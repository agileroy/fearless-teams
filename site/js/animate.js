// Mode « Animer » : le déroulé d'un atelier étape par étape, avec un minuteur par étape, le script,
// la pioche, les cartes de l'atelier, les questions de débrief et des notes (gardées dans le navigateur).

import { CARD, FAMILIES, LEVELS } from './cards.js?v=__VERSION__';
import { WORKSHOPS, WORKSHOP } from './workshops.js?v=__VERSION__';
import {
  stepDuration, totalMinutes, workshopCards, filterCards, newTimer, startTimer, pauseTimer, resetTimer, addTime,
  remainingOf, elapsedOf, isRunning, formatClock, shuffle,
} from './core.js?v=__VERSION__';
import {
  $, esc, ICON, store, flames, cardHtml, delegateCardClicks, openDraw, openGoldenRules, goldenRulesHtml,
  setupTheme, toast, copyText, chime, soundOn, setSound, formatDate, todayIso,
} from './shared.js?v=__VERSION__';
import { boardHtml, factsHtml, videoHtml } from './fiche.js?v=__VERSION__';

const params = new URLSearchParams(location.search);
const w = WORKSHOP[params.get('atelier')] ?? WORKSHOPS[0];
const KEY = `fearless-teams.animate.${w.id}`;
const deckSel = workshopCards(w);

function fresh() {
  return {
    step: 0,
    done: [],
    timers: w.steps.map((s) => newTimer((s.max ?? 0) * 60)),
    drawn: [],
    scenario: '',
    notes: '',
    deck: { families: [...(w.cards.families ?? FAMILIES.map((f) => f.id))], levels: [...(w.cards.levels ?? [1, 2, 3])] },
  };
}

function load() {
  const s = store.get(KEY);
  const base = fresh();
  if (!s || !Array.isArray(s.timers) || s.timers.length !== w.steps.length) return base;
  return {
    ...base,
    ...s,
    step: Math.min(Math.max(0, Number(s.step) || 0), w.steps.length - 1),
    drawn: (s.drawn ?? []).filter((id) => CARD[id]),
    // Un minuteur qui tournait quand la page a été fermée reprend là où il en était.
    timers: s.timers.map((t, i) => ({ ...base.timers[i], ...t })),
  };
}

let state = load();
const save = () => store.set(KEY, state);
const rung = new Set();

/* ---------- Rendu ---------- */

function renderHead() {
  document.title = `${w.name} · Animer · Fearless Teams`;
  $('#title').textContent = w.name;
  $('#tagline').textContent = w.tagline;
  $('#facts').innerHTML = factsHtml(w);
  $('#back-link').href = `ateliers.html#${w.id}`;
  const t = totalMinutes(w);
  $('#planned').textContent = t.max ? (t.min === t.max ? `${t.max} min` : `${t.min} à ${t.max} min`) : w.duration;
  if (w.team) {
    $('#team-cta').innerHTML = `<div class="banner">Les participants peuvent construire la carte depuis leur téléphone :
      <a href="equipe.html">créer une séance d'équipe en direct</a> (lien et QR code à partager, carte collective et écarts de perception en temps réel).</div>`;
  }
}

function renderSteps() {
  $('#step-list').innerHTML = w.steps.map((s, i) => `<li><button type="button" data-step="${i}" ${i === state.step ? 'aria-current="step"' : ''} class="${state.done.includes(i) ? 'done' : ''}">
    <span class="n"><span>${i + 1}</span></span><span class="t">${esc(s.title)}</span><span class="d">${esc(stepDuration(s))}</span>
  </button></li>`).join('');
}

function stepPool(step) {
  if (step.draw && typeof step.draw === 'object') return filterCards(step.draw).map((c) => c.id);
  return filterCards(state.deck).map((c) => c.id).filter((id) => deckSel.all.includes(id));
}

function renderStage() {
  const i = state.step;
  const s = w.steps[i];
  const timed = s.max != null;
  const last = state.drawn[state.drawn.length - 1];
  const extras = [];
  if (i === 0) {
    extras.push(`<div class="script-box"><span class="field-label">Script d'introduction</span><q>${esc(w.script)}</q></div>`);
  }
  if (s.rules) extras.push(`<div class="script-box"><span class="field-label">Les règles d'or</span>${goldenRulesHtml()}</div>`);
  if (s.scenario) {
    extras.push(`<div class="script-box"><span class="field-label">Scénario</span>
      ${state.scenario ? `<p class="scenario">${esc(state.scenario)}</p>` : '<p class="hint">Tirez un scénario fictif, proche du quotidien professionnel.</p>'}
      <div class="btn-row"><button type="button" class="btn btn-quiet btn-small" data-scenario>${ICON.shuffle} ${state.scenario ? 'Un autre scénario' : 'Tirer un scénario'}</button></div></div>`);
  }
  if (s.draw) {
    const pool = stepPool(s);
    extras.push(`<div class="script-box"><span class="field-label">Pioche</span>
      ${last ? `<div class="picked">${cardHtml(last, { as: 'button', lazy: false })}<div class="stack"><p><b>${esc(CARD[last].name)}</b> · ${esc(CARD[last].subtitle)}</p><p>${esc(CARD[last].prompt)}</p></div></div>` : ''}
      <div class="btn-row"><button type="button" class="btn btn-primary" data-draw ${pool.length ? '' : 'disabled'}>${ICON.shuffle} ${last ? 'Piocher une autre carte' : 'Piocher une carte'}</button>
      <span class="hint">${pool.length} carte${pool.length > 1 ? 's' : ''} dans la pioche</span></div></div>`);
  }
  if (w.team && (i === 1 || i === 2)) {
    extras.push(`<div class="banner">Carte collective en direct : <a href="equipe.html">ouvrir la séance d'équipe</a>.</div>`);
  }
  $('#stage').innerHTML = `
    <div class="stage-head">
      <div class="stack" style="gap:4px"><p class="stage-num">Étape ${i + 1} sur ${w.steps.length}</p><h2 id="step-title">${esc(s.title)}</h2></div>
      <span class="fact">${ICON.clock} ${esc(stepDuration(s))}</span>
    </div>
    <p class="stage-text">${esc(s.text)}</p>
    ${timed ? `<div class="stack" style="gap:8px">
      <div class="timer">
        <span class="timer-face" id="timer-face" role="timer" aria-label="Temps restant">${formatClock(remainingOf(state.timers[i], Date.now()))}</span>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-timer="toggle"></button>
          <button type="button" class="btn btn-quiet btn-small" data-timer="plus">+1 min</button>
          <button type="button" class="icon-btn" data-timer="reset" aria-label="Remettre le minuteur à zéro" title="Remettre à zéro">${ICON.reset}</button>
          <button type="button" class="icon-btn" data-timer="sound"></button>
        </div>
      </div>
      <div class="timer-bar" aria-hidden="true"><i id="timer-bar"></i></div>
    </div>` : `<p class="timer-label">${esc(s.label ?? '')}</p>`}
    ${extras.join('')}
    <div class="stage-nav">
      <button type="button" class="btn btn-quiet" data-nav="prev" ${i === 0 ? 'disabled' : ''}>${ICON.prev} Étape précédente</button>
      ${i < w.steps.length - 1
        ? `<button type="button" class="btn btn-primary" data-nav="next">Étape suivante ${ICON.next}</button>`
        : `<button type="button" class="btn btn-primary" data-nav="end">Terminer : notes et compte rendu</button>`}
    </div>`;
  tick();
}

function renderCards() {
  const pool = filterCards(state.deck).map((c) => c.id).filter((id) => deckSel.all.includes(id));
  const famIds = [...new Set(deckSel.all.map((id) => CARD[id].family))];
  const featured = deckSel.featured;
  const rest = pool.filter((id) => !featured.includes(id));
  $('#panel-cards').innerHTML = `
    <div class="btn-row">
      ${famIds.length > 1 ? famIds.map((f) => `<button type="button" class="toggle" data-fam="${f}" data-dfam="${f}" aria-pressed="${state.deck.families.includes(f)}"><span class="dot"></span>${esc(FAMILIES.find((x) => x.id === f).name)}</button>`).join('') : ''}
      ${LEVELS.map((l) => `<button type="button" class="toggle" data-dlevel="${l.n}" aria-pressed="${state.deck.levels.includes(l.n)}" title="${esc(l.name)}">${flames(l.n)}<span class="sr-only">${esc(l.name)}</span></button>`).join('')}
      <button type="button" class="btn btn-primary btn-small" data-draw-deck ${pool.length ? '' : 'disabled'}>${ICON.shuffle} Piocher</button>
    </div>
    ${featured.length ? `<h3>Recommandées par le guide</h3><ul class="mini-deck">${featured.map((id) => `<li>${cardHtml(id, { as: 'button', prompt: false })}</li>`).join('')}</ul>` : ''}
    ${rest.length ? `${featured.length ? '<h3>Les autres cartes de l\'atelier</h3>' : ''}<ul class="mini-deck">${rest.map((id) => `<li>${cardHtml(id, { as: 'button', prompt: false })}</li>`).join('')}</ul>` : '<p class="hint">Aucune autre carte avec ces filtres.</p>'}
    ${state.drawn.length ? `<p class="hint">Cartes piochées pendant la séance : ${state.drawn.map((id) => esc(CARD[id].name)).join(', ')}.</p>` : ''}`;
  $('#panel-questions').innerHTML = `<ul class="questions" style="font-size:19px">${w.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
    <div class="outcome"><div class="result"><b>Résultat attendu</b>${esc(w.result)}</div><div class="caution"><b>Point de vigilance</b>${esc(w.caution)}</div></div>`;
  $('#panel-fiche').innerHTML = `${videoHtml(w)}<dl class="workshop" style="gap:12px">
      <div><dt>Objectifs</dt><dd>${esc(w.objectives)}</dd></div>
      <div><dt>Matériel et préparation</dt><dd>${esc(w.material)}</dd></div>
      <div><dt>Variantes</dt><dd>${esc(w.variants)}</dd></div>
    </dl>${boardHtml(w)}`;
}

function cardList() {
  return [...$('#panel-cards').querySelectorAll('[data-card]')].map((b) => b.dataset.card);
}

/* ---------- Minuteur ---------- */

function tick() {
  const now = Date.now();
  const total = state.timers.reduce((acc, t) => acc + elapsedOf(t, now), 0);
  $('#spent').textContent = formatClock(total);
  const i = state.step;
  const t = state.timers[i];
  const face = $('#timer-face');
  // Les autres étapes dont le minuteur tourne encore sonnent aussi à la fin.
  state.timers.forEach((x, k) => {
    if (isRunning(x) && x.duration > 0 && remainingOf(x, now) <= 0 && !rung.has(k)) {
      rung.add(k);
      chime();
      if (k === i) face?.classList.add('is-done');
      toast(`Temps écoulé : ${w.steps[k].title}`);
    }
  });
  if (!face) return;
  const left = remainingOf(t, now);
  face.textContent = formatClock(left);
  face.classList.toggle('is-over', left < 0);
  const bar = $('#timer-bar');
  if (bar) bar.style.setProperty('--p', t.duration ? Math.min(1, elapsedOf(t, now) / t.duration) : 0);
  const btn = document.querySelector('[data-timer="toggle"]');
  if (btn) {
    const running = isRunning(t);
    const label = running ? `${ICON.pause} Pause` : `${ICON.play} ${elapsedOf(t, now) > 0 ? 'Reprendre' : 'Lancer le minuteur'}`;
    if (btn.dataset.label !== label) { btn.innerHTML = label; btn.dataset.label = label; }
  }
  const snd = document.querySelector('[data-timer="sound"]');
  if (snd) {
    const on = soundOn();
    snd.innerHTML = on ? ICON.sound : ICON.mute;
    snd.setAttribute('aria-label', on ? 'Couper le son de fin' : 'Activer le son de fin');
    snd.title = snd.getAttribute('aria-label');
  }
}

/* ---------- Actions ---------- */

function goTo(i) {
  state.step = Math.min(Math.max(0, i), w.steps.length - 1);
  save();
  renderSteps();
  renderStage();
  $('#step-title')?.focus?.();
}

function draw(pool) {
  openDraw({
    pool,
    title: w.name,
    seconds: (w.steps[state.step].max ?? 5) * 60,
    onDraw: (id) => {
      state.drawn = [...state.drawn.filter((x) => x !== id), id].slice(-30);
      save();
    },
  });
  // Au retour de la pioche, la dernière carte s'affiche dans l'étape.
  const obs = new MutationObserver(() => {
    if (!document.querySelector('.draw')) { obs.disconnect(); renderStage(); renderCards(); }
  });
  obs.observe(document.body, { childList: true });
}

function report() {
  const done = w.steps.filter((_, i) => state.done.includes(i)).map((s) => s.title);
  const lines = [
    `${w.name} · ${formatDate(todayIso())}`,
    `Durée : ${formatClock(state.timers.reduce((a, t) => a + elapsedOf(t, Date.now()), 0))}`,
    '',
    `Étapes réalisées : ${done.length ? done.join(', ') : 'aucune'}`,
  ];
  if (state.scenario) lines.push(`Scénario : ${state.scenario}`);
  if (state.drawn.length) lines.push(`Cartes piochées : ${state.drawn.map((id) => CARD[id].name).join(', ')}`);
  if (state.notes.trim()) lines.push('', 'Notes :', state.notes.trim());
  return lines.join('\n');
}

function selectTab(id) {
  document.querySelectorAll('[role="tab"]').forEach((t) => {
    const on = t.id === id;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
  });
}

function toggleIn(list, v) {
  if (list.includes(v)) return list.length > 1 ? list.filter((x) => x !== v) : list;
  return [...list, v];
}

function init() {
  setupTheme();
  renderHead();
  renderSteps();
  renderStage();
  renderCards();
  $('#notes').value = state.notes;

  $('#step-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (b) goTo(Number(b.dataset.step));
  });
  $('#stage').addEventListener('click', (e) => {
    const i = state.step;
    const tb = e.target.closest('[data-timer]');
    if (tb) {
      const now = Date.now();
      const t = state.timers[i];
      if (tb.dataset.timer === 'toggle') state.timers[i] = isRunning(t) ? pauseTimer(t, now) : startTimer(t, now);
      if (tb.dataset.timer === 'plus') { state.timers[i] = addTime(t, 60); rung.delete(i); }
      if (tb.dataset.timer === 'reset') { state.timers[i] = resetTimer({ ...t, duration: (w.steps[i].max ?? 0) * 60 }); rung.delete(i); $('#timer-face')?.classList.remove('is-done'); }
      if (tb.dataset.timer === 'sound') setSound(!soundOn());
      save();
      tick();
      return;
    }
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      const now = Date.now();
      state.timers[i] = pauseTimer(state.timers[i], now);
      if (nav.dataset.nav === 'prev') goTo(i - 1);
      if (nav.dataset.nav === 'next' || nav.dataset.nav === 'end') {
        if (!state.done.includes(i)) state.done.push(i);
        if (nav.dataset.nav === 'next') goTo(i + 1);
        else { save(); renderSteps(); selectTab('tab-notes'); $('#notes').focus(); }
      }
      return;
    }
    if (e.target.closest('[data-draw]')) draw(stepPool(w.steps[i]));
    if (e.target.closest('[data-scenario]')) {
      const others = (w.scenarios ?? []).filter((x) => x !== state.scenario);
      state.scenario = shuffle(others)[0] ?? '';
      save();
      renderStage();
    }
  });
  delegateCardClicks($('#stage'), () => state.drawn);
  delegateCardClicks($('#panel-cards'), cardList);
  $('#panel-cards').addEventListener('click', (e) => {
    const f = e.target.closest('[data-dfam]');
    const l = e.target.closest('[data-dlevel]');
    if (f) state.deck.families = toggleIn(state.deck.families, f.dataset.dfam);
    if (l) state.deck.levels = toggleIn(state.deck.levels, Number(l.dataset.dlevel));
    if (f || l) { save(); renderCards(); renderStage(); }
    if (e.target.closest('[data-draw-deck]')) draw(filterCards(state.deck).map((c) => c.id).filter((id) => deckSel.all.includes(id)));
  });
  document.querySelector('[role="tablist"]').addEventListener('click', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t) selectTab(t.id);
  });
  document.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const k = tabs.indexOf(document.activeElement);
    const n = tabs[(k + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(n.id);
    n.focus();
  });
  $('#notes').addEventListener('input', (e) => { state.notes = e.target.value; save(); });
  $('#copy-report').addEventListener('click', async () => toast(await copyText(report()) ? 'Compte rendu copié' : 'Copie impossible'));
  $('#print-report').addEventListener('click', () => window.print());
  $('#rules-btn').addEventListener('click', openGoldenRules);
  $('#project-btn').addEventListener('click', () => {
    document.body.classList.toggle('projecting');
    const on = document.body.classList.contains('projecting');
    $('#project-btn').setAttribute('aria-pressed', String(on));
    if (on) {
      toast('Mode projection : Échap pour en sortir');
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) document.exitFullscreen?.();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('projecting') && !document.querySelector('.draw, dialog[open]')) {
      document.body.classList.remove('projecting');
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) document.body.classList.remove('projecting');
  });
  $('#restart-btn').addEventListener('click', () => {
    if (!window.confirm('Recommencer l\'atelier ? Les minuteurs, les cartes piochées et les notes seront effacés.')) return;
    state = fresh();
    rung.clear();
    save();
    $('#notes').value = '';
    renderSteps();
    renderStage();
    renderCards();
  });
  setInterval(tick, 250);
}

init();

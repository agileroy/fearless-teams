// Page participant de la Fearless Map (participer.html?seance=…) : choisir quelques comportements,
// placer chacun dans une zone, puis partager sa carte avec l'animateur (et la retirer à tout moment).
// Tant qu'elle est partagée, la carte se met à jour à chaque changement.

import { CARD, FAMILIES } from './cards.js?v=__VERSION__';
import { ZONES } from './workshops.js?v=__VERSION__';
import { isSessionId, readMeta, sessionCards } from './team-core.js?v=__VERSION__';
import { cleanPicks, byZone, filterCards, MAX_PICKS } from './core.js?v=__VERSION__';
import { $, esc, store, cardHtml, openCardDetail, openGoldenRules, setupTheme, toast, ICON } from './shared.js?v=__VERSION__';

const view = $('#view');
const bar = $('#bar');
const sid = new URLSearchParams(location.search).get('seance');
const KEY = `fearless-teams.participant.${sid}`;

let teamStore = null;
let meta = null;
let allowed = [];
let mine = { name: '', picks: {}, shared: false, ...store.get(KEY, {}) };
let remote = null; // carte telle qu'elle est dans la base (null : pas partagée)
let famFilter = null;
let syncTimer = null;

const save = () => store.set(KEY, { name: mine.name, picks: mine.picks, shared: mine.shared });
const count = () => Object.keys(mine.picks).length;

function fail(message) {
  view.innerHTML = `<div class="banner">${message}</div>`;
  bar.hidden = true;
}

async function init() {
  setupTheme();
  if (!isSessionId(sid)) {
    fail('Ce lien de séance est incomplet. Demandez à l\'animateur de le partager à nouveau.');
    return;
  }
  try {
    const { createTeamStore } = await import('./team-store.js?v=__VERSION__');
    teamStore = createTeamStore();
    await teamStore.start();
    teamStore.onMeta(sid, (raw) => {
      const m = readMeta(raw);
      if (!m) { fail('Cette séance n\'existe pas ou a été supprimée.'); return; }
      const first = !meta;
      meta = m;
      allowed = sessionCards(meta);
      mine.picks = cleanPicks(mine.picks, allowed);
      if (first) render(); else renderBar();
    }, onError);
    teamStore.onMine(sid, (raw) => {
      remote = raw;
      if (raw && !mine.shared) { mine.shared = true; save(); }
      if (!raw && mine.shared && meta) {
        // Carte retirée par l'animateur, ou jamais arrivée : on le signale sans repartager.
        mine.shared = false;
        save();
      }
      renderBar();
    }, () => { /* pas encore de carte : lecture refusée, sans conséquence */ });
  } catch (err) {
    onError(err);
  }
}

function onError(err) {
  console.error(err);
  fail('Connexion impossible à la séance. Le VPN de l\'entreprise (proxy Zscaler) bloque Firebase : ouvrez ce lien hors VPN, ou depuis votre téléphone.');
}

function render() {
  document.title = `${meta.title} · Fearless Map`;
  const fams = FAMILIES.filter((f) => meta.families.includes(f.id));
  view.innerHTML = `<div class="stack-lg">
    <div class="section-head">
      <p class="kicker">Fearless Map · ${esc(meta.title)}</p>
      <h1 tabindex="-1">Ma carte de l'équipe</h1>
      <p class="lede">Choisissez quelques comportements qui représentent votre expérience de l'équipe (trois à huit suffisent), et placez chacun dans une zone.</p>
      <p>Ce n'est pas une évaluation individuelle, et vous pouvez placer un comportement là où il vous semble, même si d'autres le voient autrement : les écarts nourrissent la discussion. ${meta.named ? '' : '<b>Séance anonyme</b> : votre prénom n\'est pas demandé.'}</p>
      <p><button type="button" class="btn btn-quiet btn-small" id="rules">${ICON.shield} Les règles d'or</button></p>
    </div>
    <div class="board board-2x2">${ZONES.map((z) => `<div class="zone-${z.id}" data-fam><b>${esc(z.name)}</b>${esc(z.text)}</div>`).join('')}</div>
    ${meta.named ? `<label class="field-wrap" style="max-width:360px"><span class="field-label">Votre prénom</span>
      <input class="field" id="name" maxlength="50" autocomplete="given-name" value="${esc(mine.name)}"></label>` : ''}
    <section class="stack" aria-labelledby="h-cards">
      <h2 id="h-cards">Les comportements</h2>
      ${fams.length > 1 ? `<div class="btn-row" role="group" aria-label="Afficher une famille">
        <button type="button" class="toggle" data-ff="" aria-pressed="${!famFilter}">Toutes</button>
        ${fams.map((f) => `<button type="button" class="toggle" data-fam="${f.id}" data-ff="${f.id}" aria-pressed="${famFilter === f.id}"><span class="dot"></span>${esc(f.name)}</button>`).join('')}
      </div>` : ''}
      <ul class="pick-list" id="picks"></ul>
    </section>
    <section class="stack" aria-labelledby="h-mine">
      <h2 id="h-mine">Ma carte</h2>
      <div class="map" id="my-map"></div>
    </section>
  </div>`;
  renderPicks();
  renderMap();
  renderBar();
  $('#rules').addEventListener('click', openGoldenRules);
  $('#name')?.addEventListener('input', (e) => { mine.name = e.target.value; save(); scheduleSync(); renderBar(); });
}

function renderPicks() {
  const list = filterCards({ families: famFilter ? [famFilter] : meta.families, levels: meta.levels }).map((c) => c.id);
  $('#picks').innerHTML = list.map((id) => {
    const c = CARD[id];
    const z = mine.picks[id];
    return `<li class="pick ${z ? 'is-picked' : ''}" data-fam="${c.family}" data-id="${id}">
      ${cardHtml(id, { as: 'button', prompt: false })}
      <div class="pick-body">
        <p class="pick-name">${esc(c.name)} <small>${esc(c.subtitle)}</small></p>
        <div class="zone-choice" role="group" aria-label="${esc(`Zone pour ${c.name}`)}">
          ${ZONES.map((zz) => `<button type="button" class="zone-${zz.id}" data-fam data-zone="${zz.id}" aria-pressed="${z === zz.id}">${esc(zz.name)}</button>`).join('')}
        </div>
      </div>
    </li>`;
  }).join('');
}

function renderMap() {
  const z = byZone(mine.picks);
  $('#my-map').innerHTML = ZONES.map((zz) => `<div class="zone zone-${zz.id}" data-fam>
    <div class="zone-head"><b>${esc(zz.name)}</b><span>${esc(zz.text)}</span></div>
    ${z[zz.id].length ? `<ul class="zone-cards">${z[zz.id].map((id) => `<li><button type="button" class="tag" data-fam="${CARD[id].family}" data-card="${id}"><img src="img/cards/${id}.webp" alt="" width="28" height="28">${esc(CARD[id].name)}</button></li>`).join('')}</ul>` : '<p class="zone-empty">Aucun comportement.</p>'}
  </div>`).join('');
}

function renderBar() {
  if (!meta) return;
  bar.hidden = false;
  const n = count();
  const needName = meta.named && !mine.name.trim();
  const isShared = Boolean(remote) && mine.shared;
  let status;
  if (meta.closed) status = isShared ? 'Votre carte est partagée. L\'animateur a fermé les partages.' : 'L\'animateur a fermé les partages.';
  else if (isShared) status = 'Carte partagée : elle se met à jour quand vous la modifiez.';
  else if (!n) status = 'Placez au moins un comportement.';
  else if (needName) status = 'Indiquez votre prénom pour partager.';
  else status = `${n} comportement${n > 1 ? 's' : ''} placé${n > 1 ? 's' : ''}.`;
  bar.innerHTML = `<span><b>${n}/${MAX_PICKS}</b> · <span role="status">${esc(status)}</span></span>
    <span class="btn-row">
      ${isShared ? '<button type="button" class="btn btn-quiet btn-small" data-withdraw>Retirer ma carte</button>' : ''}
      ${!isShared && !meta.closed ? `<button type="button" class="btn btn-primary" data-share ${!n || needName ? 'disabled' : ''}>Partager ma carte</button>` : ''}
    </span>`;
}

function scheduleSync() {
  if (!mine.shared || !remote || meta.closed) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(sync, 500);
}

async function sync() {
  try {
    if (!count()) {
      await teamStore.withdraw(sid);
      mine.shared = false;
      save();
      toast('Carte retirée : elle ne contient plus de comportement.');
    } else {
      await teamStore.share(sid, mine, meta.named, allowed);
    }
  } catch (err) {
    console.error(err);
    toast('Mise à jour impossible. Vérifiez la connexion.');
  }
}

view.addEventListener('click', (e) => {
  const zb = e.target.closest('[data-zone]');
  if (zb) {
    const id = zb.closest('[data-id]').dataset.id;
    const z = zb.dataset.zone;
    if (mine.picks[id] === z) delete mine.picks[id];
    else {
      if (!mine.picks[id] && count() >= MAX_PICKS) { toast(`${MAX_PICKS} comportements au plus : quelques-uns suffisent.`); return; }
      mine.picks[id] = z;
    }
    mine.picks = cleanPicks(mine.picks, allowed);
    save();
    const li = zb.closest('[data-id]');
    li.classList.toggle('is-picked', Boolean(mine.picks[id]));
    li.querySelectorAll('[data-zone]').forEach((b) => b.setAttribute('aria-pressed', String(mine.picks[id] === b.dataset.zone)));
    renderMap();
    renderBar();
    scheduleSync();
    return;
  }
  const ff = e.target.closest('[data-ff]');
  if (ff) {
    famFilter = ff.dataset.ff || null;
    view.querySelectorAll('[data-ff]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.ff || null) === famFilter)));
    renderPicks();
    return;
  }
  const card = e.target.closest('[data-card]');
  if (card) openCardDetail(card.dataset.card, allowed);
});

bar.addEventListener('click', async (e) => {
  if (e.target.closest('[data-share]')) {
    try {
      mine.shared = true;
      save();
      await teamStore.share(sid, mine, meta.named, allowed);
      toast('Carte partagée avec l\'animateur');
    } catch (err) {
      console.error(err);
      mine.shared = false;
      save();
      toast(meta.closed ? 'Les partages sont fermés.' : 'Partage impossible. Vérifiez la connexion.');
    }
    renderBar();
  }
  if (e.target.closest('[data-withdraw]')) {
    try {
      await teamStore.withdraw(sid);
      mine.shared = false;
      save();
      toast('Carte retirée');
    } catch (err) {
      console.error(err);
      toast('Retrait impossible. Vérifiez la connexion.');
    }
    renderBar();
  }
});

init();

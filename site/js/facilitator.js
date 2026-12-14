// Page d'animation de la Fearless Map en équipe (equipe.html) :
// créer une séance, inviter (lien, QR code), voir la carte collective et les écarts de perception en direct,
// choisir des expérimentations, garder une trace (synthèse, impression, fichier .json relisible hors connexion).

import { CARD, FAMILIES, LEVELS } from './cards.js?v=__VERSION__';
import { WORKSHOP, ZONES } from './workshops.js?v=__VERSION__';
import {
  isSessionId, isKey, readMeta, readParticipants, aggregateMap, collectiveZones, summaryText, sessionRecord, readRecord, sessionCards,
} from './team-core.js?v=__VERSION__';
import { byZone } from './core.js?v=__VERSION__';
import {
  $, esc, ICON, store, flames, famChip, openCardDetail, setupTheme, toast, copyText, qrSvg, downloadJson, slugify,
  formatDate, todayIso, openGoldenRules,
} from './shared.js?v=__VERSION__';

const HOSTED_KEY = 'fearless-teams.hosted';
const W = WORKSHOP['fearless-map'];
const view = $('#view');
const params = new URLSearchParams(location.search);

let teamStore = null;
let sid = params.get('seance');
let key = new URLSearchParams(location.hash.slice(1)).get('cle');
let meta = null;
let participants = [];
let review = false; // relecture d'un fichier, sans connexion
let local = { experiments: [], notes: '' };
let unsub = [];

const hosted = () => store.get(HOSTED_KEY, {});
const localKey = () => `fearless-teams.map.${sid}`;
const saveLocal = () => { if (!review) store.set(localKey(), local); };
const participantUrl = () => new URL(`participer.html?seance=${sid}`, location.href).href;
const hostUrl = () => new URL(`equipe.html?seance=${sid}#cle=${key}`, location.href).href;

async function connect() {
  if (teamStore) return teamStore;
  const { createTeamStore } = await import('./team-store.js?v=__VERSION__');
  teamStore = createTeamStore();
  await teamStore.start();
  return teamStore;
}

const offlineMessage = `<div class="banner">Connexion impossible à la base de la séance. Le VPN de l'entreprise (proxy Zscaler) bloque Firebase :
  ouvrez cette page hors VPN, ou depuis un téléphone.</div>`;

/* ---------- Accueil : créer une séance ---------- */

function renderHome() {
  document.title = 'Fearless Map en équipe · Fearless Teams';
  const mine = Object.entries(hosted()).sort((a, b) => (b[1].createdAt ?? 0) - (a[1].createdAt ?? 0)).slice(0, 8);
  view.innerHTML = `<div class="stack-lg">
    <div class="section-head">
      <p class="kicker">Atelier 03 · en direct</p>
      <h1 tabindex="-1">Fearless Map en équipe</h1>
      <p class="lede">${esc(W.tagline)} Chacun place, depuis son téléphone ou son ordinateur, quelques comportements dans les quatre zones. Vous voyez la carte collective et les écarts de perception se construire en direct.</p>
    </div>
    ${boardZones()}
    <form class="panel form-grid" id="create">
      <h2>Nouvelle séance</h2>
      <label class="field-wrap"><span class="field-label">Nom de la séance</span>
        <input class="field" name="title" required maxlength="80" placeholder="Équipe Orion, rétro de janvier…"></label>
      <fieldset class="field-wrap" style="border:0;padding:0;margin:0">
        <legend class="field-label">Participants</legend>
        <div class="radio-row">
          <label><input type="radio" name="named" value="0" checked> Anonymes</label>
          <label><input type="radio" name="named" value="1"> Avec leur prénom</label>
        </div>
        <span class="hint">Le guide suggère la cartographie anonyme comme variante ; elle libère souvent la parole.</span>
      </fieldset>
      <fieldset class="field-wrap" style="border:0;padding:0;margin:0">
        <legend class="field-label">Familles proposées</legend>
        <div class="checks">${FAMILIES.map((f) => `<label class="toggle" data-fam="${f.id}"><input type="checkbox" name="families" value="${f.id}" checked class="sr-only"><span class="dot"></span>${esc(f.name)}</label>`).join('')}</div>
        <span class="hint">Variante du guide : la cartographie d'une seule famille.</span>
      </fieldset>
      <fieldset class="field-wrap" style="border:0;padding:0;margin:0">
        <legend class="field-label">Intensités</legend>
        <div class="checks">${LEVELS.map((l) => `<label class="toggle"><input type="checkbox" name="levels" value="${l.n}" checked class="sr-only">${flames(l.n)} ${esc(l.name)}</label>`).join('')}</div>
      </fieldset>
      <p class="hint" id="create-count"></p>
      <div class="btn-row"><button class="btn btn-primary" type="submit">${ICON.map} Créer la séance</button></div>
      <div id="create-error"></div>
    </form>
    ${mine.length ? `<section class="panel stack"><h2>Mes séances</h2><ul class="people">${mine.map(([id, h]) => `<li>
      <span><b>${esc(h.title ?? id)}</b> <span class="hint">${h.createdAt ? formatDate(new Date(h.createdAt).toISOString().slice(0, 10)) : ''}</span></span>
      <a class="btn btn-quiet btn-small" href="equipe.html?seance=${id}#cle=${h.key}">Rouvrir</a></li>`).join('')}</ul></section>` : ''}
    <p class="hint">Une séance enregistrée en fichier .json ? <button type="button" class="btn btn-quiet btn-small" id="open-file">La revoir à partir du fichier</button></p>
    <p class="hint">Pour animer l'atelier pas à pas (minuteurs, script, questions) : <a href="animer.html?atelier=fearless-map">mode Animer de la Fearless Map</a>.</p>
  </div>`;
  const form = $('#create');
  const syncToggles = () => {
    form.querySelectorAll('label.toggle').forEach((l) => l.querySelector('input') && l.setAttribute('aria-pressed', String(l.querySelector('input').checked)));
    const fams = [...form.querySelectorAll('[name=families]:checked')].map((i) => i.value);
    const lvls = [...form.querySelectorAll('[name=levels]:checked')].map((i) => Number(i.value));
    const n = sessionCards({ families: fams.length ? fams : FAMILIES.map((f) => f.id), levels: lvls.length ? lvls : [1, 2, 3] }).length;
    $('#create-count').textContent = `${n} cartes proposées aux participants.`;
  };
  form.addEventListener('change', (e) => {
    const group = [...form.querySelectorAll(`[name=${e.target.name}]`)];
    if (e.target.type === 'checkbox' && !group.some((i) => i.checked)) e.target.checked = true; // jamais vide
    syncToggles();
  });
  syncToggles();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      const s = await connect();
      const fields = {
        title: data.get('title'),
        named: data.get('named') === '1',
        families: data.getAll('families'),
        levels: data.getAll('levels').map(Number),
      };
      const created = await s.createSession(fields);
      const list = hosted();
      list[created.sid] = { key: created.key, title: String(fields.title).trim().slice(0, 80), createdAt: Date.now() };
      store.set(HOSTED_KEY, list);
      sid = created.sid;
      key = created.key;
      history.replaceState(null, '', `equipe.html?seance=${sid}#cle=${key}`);
      await openSession();
    } catch (err) {
      console.error(err);
      $('#create-error').innerHTML = offlineMessage;
      btn.disabled = false;
    }
  });
  $('#open-file').addEventListener('click', () => $('#file-input').click());
}

function boardZones() {
  return `<div class="board board-2x2" aria-label="Les quatre zones">${ZONES.map((z) => `<div class="zone-${z.id}" data-fam><b>${esc(z.name)}</b>${esc(z.text)}</div>`).join('')}</div>`;
}

/* ---------- Séance ---------- */

async function openSession() {
  view.innerHTML = '<p class="hint">Connexion à la séance…</p>';
  local = { experiments: [], notes: '', ...store.get(localKey(), {}) };
  try {
    const s = await connect();
    if (!isKey(key)) key = hosted()[sid]?.key;
    if (!isKey(key)) {
      view.innerHTML = `<div class="banner">Ce lien d'animation est incomplet : il manque la clé (#cle=…). Rouvrez la séance depuis le lien complet, sur l'appareil qui l'a créée.</div>`;
      return;
    }
    await s.claimOwner(sid, key);
    const list = hosted();
    if (!list[sid]) { list[sid] = { key, createdAt: Date.now() }; store.set(HOSTED_KEY, list); }
    unsub.forEach((u) => u());
    unsub = [
      s.onMeta(sid, (raw) => {
        meta = readMeta(raw);
        if (!meta) { view.innerHTML = '<div class="banner">Cette séance n\'existe plus.</div>'; return; }
        const l2 = hosted();
        if (l2[sid] && l2[sid].title !== meta.title) { l2[sid].title = meta.title; l2[sid].createdAt = meta.createdAt ?? l2[sid].createdAt; store.set(HOSTED_KEY, l2); }
        renderSession();
      }, onError),
      s.onParticipants(sid, (raw) => { participants = readParticipants(raw); if (meta) renderLive(); }, onError),
    ];
  } catch (err) {
    onError(err);
  }
}

function onError(err) {
  console.error(err);
  view.innerHTML = offlineMessage;
}

function renderSession() {
  document.title = `${meta.title} · Fearless Map · Fearless Teams`;
  const cards = sessionCards(meta);
  const qr = review ? '' : qrSvg(participantUrl(), 'QR code du lien participant');
  view.innerHTML = `<div class="stack-lg">
    <div class="stage-head">
      <div class="stack" style="gap:6px">
        <p class="kicker">Fearless Map ${review ? '· relecture d\'un fichier' : 'en équipe'}</p>
        <h1 tabindex="-1">${esc(meta.title)}</h1>
        <div class="chips">
          ${review ? '' : `<span class="status ${meta.closed ? 'is-closed' : ''}">${meta.closed ? 'Partage fermé' : 'Ouverte aux partages'}</span>`}
          <span class="chip">${meta.named ? 'Avec prénoms' : 'Anonyme'}</span>
          ${meta.families.map(famChip).join(' ')}
          <span class="chip">${meta.levels.map((l) => flames(l)).join(' ')}</span>
          <span class="chip">${cards.length} cartes</span>
        </div>
      </div>
      <div class="btn-row no-print">
        <button type="button" class="btn btn-quiet btn-small" data-act="rules">${ICON.shield} Règles d'or</button>
        <a class="btn btn-quiet btn-small" href="animer.html?atelier=fearless-map">${ICON.play} Mode Animer</a>
      </div>
    </div>
    ${review ? '' : `<section class="panel share-box no-print" aria-labelledby="h-invite">
      <div class="stack">
        <h2 id="h-invite">Inviter les participants</h2>
        <p>Chacun ouvre ce lien sur son téléphone ou son ordinateur, place quelques comportements, puis partage sa carte.</p>
        <div class="linkline"><input class="field" readonly value="${esc(participantUrl())}" aria-label="Lien participant"><button type="button" class="btn btn-primary btn-small" data-act="copy-link">${ICON.copy} Copier</button></div>
        <details><summary class="hint">Lien d'animation (pour rouvrir cette page ailleurs : ne pas le partager)</summary>
          <div class="linkline" style="margin-top:8px"><input class="field" readonly value="${esc(hostUrl())}" aria-label="Lien d'animation"><button type="button" class="btn btn-quiet btn-small" data-act="copy-host">${ICON.copy} Copier</button></div></details>
        <p class="hint">Le VPN de l'entreprise bloque la séance : à ouvrir hors VPN, ou depuis un téléphone.</p>
      </div>
      ${qr}
    </section>`}
    <div id="live"></div>
    <section class="panel stack" aria-labelledby="h-exp">
      <h2 id="h-exp">Choisir une expérimentation</h2>
      <p>Sélectionner un ou deux comportements à renforcer et définir comment les expérimenter. ${review ? '' : 'Gardé dans ce navigateur, jamais dans la base partagée.'}</p>
      <ul class="experiments" id="experiments"></ul>
      <div class="btn-row no-print"><button type="button" class="btn btn-quiet btn-small" data-act="add-exp">+ Ajouter une expérimentation</button></div>
      <label class="field-wrap"><span class="field-label">Notes</span>
        <textarea class="field" id="notes" rows="4" maxlength="5000">${esc(local.notes)}</textarea></label>
    </section>
    <section class="panel stack no-print">
      <h2>Garder une trace</h2>
      <div class="btn-row">
        <button type="button" class="btn btn-quiet" data-act="copy-summary">${ICON.copy} Copier la synthèse</button>
        <button type="button" class="btn btn-quiet" data-act="print">${ICON.print} Imprimer</button>
        <button type="button" class="btn btn-quiet" data-act="save">${ICON.save} Enregistrer la séance (.json)</button>
      </div>
      ${review ? '<p class="hint"><a href="equipe.html">Revenir à l\'accueil de la Fearless Map en équipe</a></p>' : `<div class="btn-row">
        <button type="button" class="btn btn-quiet btn-small" data-act="close">${meta.closed ? 'Rouvrir les partages' : 'Fermer les partages'}</button>
        <button type="button" class="btn btn-danger btn-small" data-act="delete">Supprimer la séance</button>
      </div>
      <p class="hint">Les cartes partagées restent dans la base jusqu'à la suppression de la séance : pensez à la supprimer après le débrief, une fois la séance enregistrée.</p>`}
    </section>
  </div>`;
  renderLive();
  renderExperiments();
  $('#notes').addEventListener('input', (e) => { local.notes = e.target.value; saveLocal(); });
}

function tag(id, count, gap = false) {
  const c = CARD[id];
  return `<li><button type="button" class="tag ${gap ? 'is-gap' : ''}" data-fam="${c.family}" data-card="${id}" aria-label="${esc(`${c.name} : ${count} personne${count > 1 ? 's' : ''}${gap ? ', perceptions divergentes' : ''}`)}">
    <img src="img/cards/${id}.webp" alt="" width="28" height="28" loading="lazy">${esc(c.name)}<span class="n">${count}</span></button></li>`;
}

function spreadRow(r) {
  const c = CARD[r.id];
  return `<li>
    <button type="button" class="tag" data-fam="${c.family}" data-card="${r.id}"><img src="img/cards/${r.id}.webp" alt="" width="28" height="28" loading="lazy">${esc(c.name)}<span class="n">${r.total}</span></button>
    <div class="spread-bar" role="img" aria-label="${esc(ZONES.filter((z) => r.counts[z.id]).map((z) => `${z.name} : ${r.counts[z.id]}`).join(', '))}">
      ${ZONES.filter((z) => r.counts[z.id]).map((z) => `<span class="zone-${z.id}" style="flex:${r.counts[z.id]}" data-fam>${r.counts[z.id]}</span>`).join('')}
    </div></li>`;
}

function renderLive() {
  const live = $('#live');
  if (!live) return;
  const rows = aggregateMap(participants);
  const zones = collectiveZones(rows);
  const gaps = rows.filter((r) => r.divergent);
  const placed = participants.reduce((a, p) => a + Object.keys(p.picks).length, 0);
  live.innerHTML = `<div class="stack-lg">
    <div class="stat" aria-live="polite">
      <div><b>${participants.length}</b><span>carte${participants.length > 1 ? 's' : ''} partagée${participants.length > 1 ? 's' : ''}</span></div>
      <div><b>${placed}</b><span>placements</span></div>
      <div><b>${rows.length}</b><span>comportements cités</span></div>
      <div><b>${gaps.length}</b><span>écart${gaps.length > 1 ? 's' : ''} de perception</span></div>
    </div>
    <section class="stack" aria-labelledby="h-map">
      <h2 id="h-map">Notre Fearless Map</h2>
      <p class="hint">Un même comportement apparaît dans chaque zone où il a été placé ; le nombre indique combien de personnes l'y ont mis. Contour orange : perceptions divergentes.</p>
      <div class="map">${ZONES.map((z) => `<div class="zone zone-${z.id}" data-fam>
        <div class="zone-head"><b>${esc(z.name)}</b><span>${esc(z.text)}</span></div>
        ${zones[z.id].length ? `<ul class="zone-cards">${zones[z.id].map((x) => tag(x.id, x.count, x.divergent)).join('')}</ul>` : `<p class="zone-empty">${participants.length ? 'Rien ici pour l\'instant.' : 'En attente des premières cartes…'}</p>`}
      </div>`).join('')}</div>
    </section>
    <section class="panel stack" aria-labelledby="h-gaps">
      <h2 id="h-gaps">Explorer les écarts</h2>
      <p>Discuter des différences de perception sans imposer de consensus.</p>
      <div class="legend">${ZONES.map((z) => `<span class="zone-${z.id}" data-fam><i></i>${esc(z.name)}</span>`).join('')}</div>
      ${gaps.length ? `<ul class="spread">${gaps.map(spreadRow).join('')}</ul>` : '<p class="hint">Aucun écart marqué pour l\'instant.</p>'}
      ${rows.length > gaps.length ? `<details><summary><b>Tous les comportements cités (${rows.length})</b></summary><ul class="spread" style="margin-top:12px">${rows.map(spreadRow).join('')}</ul></details>` : ''}
      <h3>Questions de facilitation</h3>
      <ul class="questions">${W.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
      <p class="note">${esc(W.caution)}</p>
    </section>
    ${participants.length ? `<section class="panel stack" aria-labelledby="h-people">
      <h2 id="h-people">${meta.named ? 'Les cartes de chacun' : 'Cartes partagées'}</h2>
      <ul class="people">${participants.map((p, i) => {
        const z = byZone(p.picks);
        return `<li><span><b>${esc(meta.named ? p.name : `Carte ${i + 1}`)}</b> <span class="hint">${ZONES.map((zz) => z[zz.id].length ? `${zz.name} : ${z[zz.id].map((id) => CARD[id].name).join(', ')}` : '').filter(Boolean).join(' · ')}</span></span>
          ${review ? '' : `<button type="button" class="btn btn-danger btn-small no-print" data-remove="${p.uid}">Retirer</button>`}</li>`;
      }).join('')}</ul>
    </section>` : ''}
  </div>`;
  refreshExperimentOptions();
}

/* ---------- Expérimentations ---------- */

function expOptions(selected) {
  const rows = aggregateMap(participants);
  const cited = rows.map((r) => r.id);
  const others = sessionCards(meta).filter((id) => !cited.includes(id));
  const opt = (id) => `<option value="${id}" ${id === selected ? 'selected' : ''}>${esc(CARD[id].name)}</option>`;
  return `<option value="">Choisir un comportement…</option>
    ${cited.length ? `<optgroup label="Cités dans la carte">${cited.map(opt).join('')}</optgroup>` : ''}
    <optgroup label="Autres cartes">${others.map(opt).join('')}</optgroup>`;
}

function refreshExperimentOptions() {
  document.querySelectorAll('#experiments select').forEach((s) => { s.innerHTML = expOptions(s.value); });
}

function renderExperiments() {
  const ul = $('#experiments');
  if (!ul) return;
  if (!local.experiments.length) local.experiments.push({ id: `x${Date.now()}`, card: '', how: '', review: '' });
  ul.innerHTML = local.experiments.map((x) => `<li class="experiment" data-exp="${x.id}">
    <label class="field-wrap"><span class="field-label">Comportement</span><select class="field" data-f="card">${expOptions(x.card)}</select></label>
    <label class="field-wrap"><span class="field-label">Comment l'expérimenter ?</span><textarea class="field" rows="2" maxlength="500" data-f="how" placeholder="Situation, petit pas concret, ce qu'on veut observer">${esc(x.how)}</textarea></label>
    <label class="field-wrap"><span class="field-label">Date de réinspection</span><input class="field" type="date" data-f="review" value="${esc(x.review)}"></label>
    <button type="button" class="icon-btn no-print" data-del-exp aria-label="Retirer cette expérimentation">${ICON.close}</button>
  </li>`).join('');
}

/* ---------- Actions ---------- */

async function onAction(e) {
  const card = e.target.closest('[data-card]');
  if (card) {
    const ids = [...new Set([...view.querySelectorAll('[data-card]')].map((b) => b.dataset.card))];
    openCardDetail(card.dataset.card, ids);
    return;
  }
  const rm = e.target.closest('[data-remove]');
  if (rm) {
    if (!window.confirm('Retirer cette carte de la séance ? La personne pourra la partager à nouveau.')) return;
    try { await teamStore.removeParticipant(sid, rm.dataset.remove); } catch (err) { onError(err); }
    return;
  }
  if (e.target.closest('[data-del-exp]')) {
    const id = e.target.closest('[data-exp]').dataset.exp;
    local.experiments = local.experiments.filter((x) => x.id !== id);
    saveLocal();
    renderExperiments();
    return;
  }
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (!act) return;
  if (act === 'rules') openGoldenRules();
  if (act === 'copy-link') toast(await copyText(participantUrl()) ? 'Lien participant copié' : 'Copie impossible');
  if (act === 'copy-host') toast(await copyText(hostUrl()) ? 'Lien d\'animation copié' : 'Copie impossible');
  if (act === 'add-exp') {
    if (local.experiments.length >= 5) { toast('Cinq expérimentations au plus : le guide en conseille une ou deux.'); return; }
    local.experiments.push({ id: `x${Date.now()}`, card: '', how: '', review: '' });
    saveLocal();
    renderExperiments();
  }
  if (act === 'copy-summary') {
    const text = summaryText({ meta, participants, experiments: local.experiments.map(expForText), notes: local.notes, date: formatDate(todayIso()) });
    toast(await copyText(text) ? 'Synthèse copiée' : 'Copie impossible');
  }
  if (act === 'print') window.print();
  if (act === 'save') {
    const rec = sessionRecord({ sid, meta, participants, experiments: local.experiments, notes: local.notes, savedAt: new Date().toISOString() });
    downloadJson(rec, `fearless-map-${slugify(meta.title, 'seance')}-${todayIso()}.json`);
  }
  if (act === 'close') {
    try { await teamStore.setClosed(sid, !meta.closed); } catch (err) { onError(err); }
  }
  if (act === 'delete') {
    if (!window.confirm('Supprimer définitivement la séance et toutes les cartes partagées ? Pensez à l\'enregistrer avant si vous voulez la garder.')) return;
    try {
      unsub.forEach((u) => u());
      unsub = [];
      await teamStore.deleteSession(sid);
      const list = hosted();
      delete list[sid];
      store.set(HOSTED_KEY, list);
      store.remove(localKey());
      history.replaceState(null, '', 'equipe.html');
      sid = null;
      key = null;
      toast('Séance supprimée');
      renderHome();
    } catch (err) { onError(err); }
  }
}

const expForText = (x) => ({ ...x, review: x.review ? formatDate(x.review) : '' });

function onInput(e) {
  const row = e.target.closest('[data-exp]');
  if (!row) return;
  const x = local.experiments.find((y) => y.id === row.dataset.exp);
  if (!x) return;
  x[e.target.dataset.f] = e.target.value;
  saveLocal();
}

/* ---------- Relecture d'un fichier ---------- */

$('#file-input').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const rec = readRecord(JSON.parse(await file.text()));
    if (!rec) throw new Error('format');
    review = true;
    sid = rec.sid || 'fichier';
    meta = rec.meta;
    participants = rec.participants;
    local = { experiments: rec.experiments, notes: rec.notes };
    renderSession();
  } catch {
    toast('Ce fichier n\'est pas une séance Fearless Map.');
  }
});

function init() {
  setupTheme();
  view.addEventListener('click', onAction);
  view.addEventListener('input', onInput);
  view.addEventListener('change', onInput);
  if (isSessionId(sid)) openSession();
  else renderHome();
}

init();

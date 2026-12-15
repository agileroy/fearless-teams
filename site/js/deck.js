// Page « Le jeu » : familles, intensités, les 60 cartes filtrables, détail d'une carte et pioche.

import { CARDS, FAMILIES, LEVELS } from './cards.js?v=__VERSION__';
import { filterCards, normalizeFilter } from './core.js?v=__VERSION__';
import {
  $, esc, store, flames, cardHtml, delegateCardClicks, openDraw, goldenRulesHtml, setupTheme, announce,
} from './shared.js?v=__VERSION__';

const FILTER_KEY = 'fearless-teams.filter';
const saved = store.get(FILTER_KEY, {});
const state = {
  families: Array.isArray(saved.families) ? saved.families : FAMILIES.map((f) => f.id),
  levels: Array.isArray(saved.levels) ? saved.levels : [1, 2, 3],
  query: '',
};
let shown = [];

function renderStatic() {
  $('#families').innerHTML = FAMILIES.map((f) => `<article class="family" data-fam="${f.id}">
    <h3 class="family-band">${esc(f.name)}</h3>
    <div class="family-body"><p class="family-motto">${esc(f.motto)}</p><p>${esc(f.text)}</p></div>
  </article>`).join('');
  $('#levels').innerHTML = LEVELS.map((l) => `<article class="level">
    ${flames(l.n)}
    <h3>${l.n} · ${esc(l.name)}</h3>
    <p><b>${esc(l.short)}.</b> ${esc(l.text)}</p>
  </article>`).join('');
  $('#golden').innerHTML = goldenRulesHtml();
  const fan = ['passion', 'curiosite', 'ecoute', 'gratitude'];
  const heroFan = $('#hero-fan'); // éventail d'accueil, remplacé par la vidéo de présentation
  if (heroFan) heroFan.innerHTML = fan.map((id) => cardHtml(id, { lazy: false })).join('');
  $('#filter-families').innerHTML = FAMILIES.map((f) => `<button type="button" class="toggle" data-fam="${f.id}" data-family="${f.id}"><span class="dot"></span>${esc(f.name)}</button>`).join('');
  $('#filter-levels').innerHTML = LEVELS.map((l) => `<button type="button" class="toggle" data-level="${l.n}" title="${esc(l.name)}">${flames(l.n)}<span class="sr-only">${esc(l.name)}</span></button>`).join('');
}

let expanded = false;

function render() {
  const f = normalizeFilter(state);
  document.querySelectorAll('[data-family]').forEach((b) => b.setAttribute('aria-pressed', String(state.families.includes(b.dataset.family))));
  document.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(state.levels.includes(Number(b.dataset.level)))));
  const list = filterCards(f);
  shown = list.map((c) => c.id);
  // Sans filtre ni recherche, l'accueil montre un aperçu (3 cartes par famille) : la page reste courte.
  const whole = list.length === CARDS.length;
  const visible = whole && !expanded ? FAMILIES.flatMap((fam) => list.filter((c) => c.family === fam.id).slice(0, 3)) : list;
  $('#deck').innerHTML = visible.map((c) => `<li>${cardHtml(c.id, { as: 'button' })}</li>`).join('');
  $('#deck-empty').hidden = list.length > 0;
  $('#deck-count').textContent = visible.length < list.length ? `${visible.length} sur ${list.length}` : `${list.length} carte${list.length > 1 ? 's' : ''}`;
  $('#deck-more').hidden = !whole;
  $('#deck-more').textContent = expanded ? 'Réduire' : `Voir les ${CARDS.length} cartes`;
  $('#deck-more').setAttribute('aria-expanded', String(expanded));
  $('#draw-deck').disabled = !list.length;
  store.set(FILTER_KEY, { families: state.families, levels: state.levels });
}

/** Une bascule de filtre : on ne vide jamais complètement un groupe (le dernier élément reste coché). */
function toggle(list, value) {
  if (list.includes(value)) return list.length > 1 ? list.filter((v) => v !== value) : list;
  return [...list, value];
}

function init() {
  setupTheme();
  renderStatic();
  render();
  $('#filter-families').addEventListener('click', (e) => {
    const b = e.target.closest('[data-family]');
    if (!b) return;
    state.families = toggle(state.families, b.dataset.family);
    render();
  });
  $('#filter-levels').addEventListener('click', (e) => {
    const b = e.target.closest('[data-level]');
    if (!b) return;
    state.levels = toggle(state.levels, Number(b.dataset.level));
    render();
  });
  let t = null;
  $('#filter-query').addEventListener('input', (e) => {
    state.query = e.target.value;
    clearTimeout(t);
    t = setTimeout(() => { render(); announce($('#deck-count').textContent); }, 150);
  });
  $('#deck-more').addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded) $('#deck-title').scrollIntoView({ block: 'start' });
  });
  $('#filter-reset').addEventListener('click', () => {
    state.families = FAMILIES.map((f) => f.id);
    state.levels = [1, 2, 3];
    state.query = '';
    $('#filter-query').value = '';
    render();
  });
  delegateCardClicks($('#deck'), () => shown);
  $('#draw-deck').addEventListener('click', () => openDraw({ pool: shown, title: 'Pioche dans la sélection' }));
  $('#draw-hero').addEventListener('click', () => openDraw({ pool: CARDS.filter((c) => c.level === 1).map((c) => c.id), title: 'Une carte Warm up pour commencer' }));
}

init();

// Briques communes à toutes les pages : carte du jeu, flammes, détail d'une carte, pioche plein écran,
// règles d'or, thème, petits outils (toast, copie, QR code, fichiers).

import { CARD, FAMILY, LEVELS, GOLDEN_RULES } from './cards.js?v=__VERSION__';
import { WORKSHOPS } from './workshops.js?v=__VERSION__';
import {
  drawFrom, newTimer, startTimer, pauseTimer, resetTimer, remainingOf, isRunning, formatClock, workshopsFeaturing,
} from './core.js?v=__VERSION__';

const THEME_KEY = 'theme'; // partagé avec la boîte à outils (même origine)

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Stockage local tolérant (navigation privée, stockage plein). */
export const store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* non mémorisé */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* rien */ }
  },
};

/* ---------- Icônes ---------- */

const FLAME = 'M12 1.8c.9 3.6 4.9 5.6 4.9 11a4.9 4.9 0 0 1-9.8 0c0-2.3 1-3.8 2.2-5 .1 1.8.8 3 1.9 3.4-.5-3.3.2-6.6.8-9.4z';
export const flameSvg = (on) => `<svg viewBox="6.6 1.4 10.8 16.8" aria-hidden="true"><path class="${on ? 'on' : 'off'}" d="${FLAME}"/></svg>`;

export function flames(level) {
  const lv = LEVELS[level - 1];
  return `<span class="flames" role="img" aria-label="Intensité ${level} sur 3 : ${esc(lv?.name ?? '')}">${[1, 2, 3].map((n) => flameSvg(n <= level)).join('')}</span>`;
}

export const ICON = {
  close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M16 4v16"/></svg>',
  reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.6 3 2.2 3.5 5.2"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + FLAME + '"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
  screen: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/></svg>',
};

/* ---------- La carte ---------- */

/**
 * Carte du jeu en HTML, comme la vraie. `as` : 'div' (décor), 'button' (ouvre le détail) ou 'li'.
 * Les cartes affichées comme boutons portent data-card pour la délégation d'événements.
 */
export function cardHtml(id, { as = 'div', featured = false, cls = '', lazy = true, prompt = true } = {}) {
  const c = CARD[id];
  if (!c) return '';
  const fam = FAMILY[c.family];
  const attrs = as === 'button'
    ? `type="button" data-card="${c.id}"`
    : 'aria-hidden="true"';
  return `<${as} class="fcard ${featured ? 'is-featured' : ''} ${cls}" data-fam="${c.family}" ${attrs}>
    <span class="fcard-band">${esc(fam.name.toUpperCase())}</span>
    <img class="fcard-ill" src="img/cards/${c.id}.webp" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async" width="320" height="320">
    <span class="fcard-name">${esc(c.name)}</span>
    <span class="fcard-sub">${esc(c.subtitle)}</span>
    ${prompt ? `<span class="fcard-prompt">${esc(c.prompt)}</span>` : ''}
    <span class="fcard-foot"></span>
    ${flames(c.level).replace('role="img"', 'aria-hidden="true"')}
    ${as === 'button' ? `<span class="sr-only">, intensité ${c.level} sur 3</span>` : ''}
  </${as}>`;
}

export const famChip = (famId) => `<span class="chip" data-fam="${famId}">${esc(FAMILY[famId].name)}</span>`;

/* ---------- Détail d'une carte (fenêtre) ---------- */

let detailDialog = null;

/**
 * Ouvre le détail d'une carte : la carte originale, sa famille, son niveau et les ateliers qui la recommandent.
 * `list` : ids de la liste affichée, pour passer à la carte précédente ou suivante.
 */
export function openCardDetail(id, list = []) {
  if (!detailDialog) {
    detailDialog = document.createElement('dialog');
    detailDialog.className = 'card-dialog';
    document.body.append(detailDialog);
    detailDialog.addEventListener('click', (e) => {
      if (e.target === detailDialog || e.target.closest('[data-close]')) detailDialog.close();
      const go = e.target.closest('[data-go]');
      if (go) openCardDetail(go.dataset.go, detailDialog._list);
    });
    detailDialog.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const btn = detailDialog.querySelector(e.key === 'ArrowLeft' ? '[data-dir="prev"]' : '[data-dir="next"]');
      if (btn && !btn.disabled) btn.click();
    });
  }
  const c = CARD[id];
  const fam = FAMILY[c.family];
  const lv = LEVELS[c.level - 1];
  const i = list.indexOf(id);
  const prev = i > 0 ? list[i - 1] : null;
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
  const featuring = workshopsFeaturing(id, WORKSHOPS);
  detailDialog._list = list;
  detailDialog.setAttribute('aria-label', c.name);
  detailDialog.innerHTML = `<div class="sheet" data-fam="${c.family}">
    <button type="button" class="icon-btn sheet-close" data-close aria-label="Fermer">${ICON.close}</button>
    <div class="detail">
      <div class="detail-card"><img src="img/full/${c.id}.webp" alt="${esc(`Carte ${c.name} : ${c.prompt}`)}" width="440" height="618"></div>
      <div class="detail-text">
        <div class="chips">${famChip(c.family)} <span class="chip">${flames(c.level)} ${esc(lv.name)}</span></div>
        <h2>${esc(c.name)}</h2>
        <p class="detail-prompt">${esc(c.prompt)}</p>
        <dl class="detail-meta">
          <dt>${esc(fam.name)} · ${esc(fam.motto)}</dt>
          <dd>${esc(fam.text)}</dd>
          <dt>Niveau ${c.level} · ${esc(lv.name)} : ${esc(lv.short.toLowerCase())}</dt>
          <dd>${esc(lv.text)}</dd>
          ${featuring.length ? `<dt>Recommandée par le guide pour</dt>
          <dd>${featuring.map((w) => `<a href="ateliers.html#${w.id}">${esc(w.name)}</a>`).join(', ')}</dd>` : ''}
        </dl>
        ${list.length > 1 ? `<div class="detail-nav">
          <button type="button" class="btn btn-quiet btn-small" data-dir="prev" ${prev ? `data-go="${prev}"` : 'disabled'}>${ICON.prev} Précédente</button>
          <button type="button" class="btn btn-quiet btn-small" data-dir="next" ${next ? `data-go="${next}"` : 'disabled'}>Suivante ${ICON.next}</button>
        </div>` : ''}
      </div>
    </div>
  </div>`;
  if (!detailDialog.open) detailDialog.showModal();
  detailDialog.querySelector(next ? '[data-dir="next"]' : '[data-close]')?.focus();
}

/** Ouvre le détail au clic sur une carte affichée comme bouton dans `root`. */
export function delegateCardClicks(root, listFn) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-card]');
    if (b && root.contains(b)) openCardDetail(b.dataset.card, listFn());
  });
}

/* ---------- Règles d'or ---------- */

export const goldenRulesHtml = () => `<ul class="golden">${GOLDEN_RULES.map((r) => `<li>${esc(r.replace(/\.$/, ''))}</li>`).join('')}</ul>`;

let rulesDialog = null;
export function openGoldenRules() {
  if (!rulesDialog) {
    rulesDialog = document.createElement('dialog');
    rulesDialog.setAttribute('aria-label', 'Les règles d\'or');
    rulesDialog.innerHTML = `<div class="sheet">
      <button type="button" class="icon-btn sheet-close" data-close aria-label="Fermer">${ICON.close}</button>
      <h2>Les règles d'or</h2>
      ${goldenRulesHtml()}
    </div>`;
    document.body.append(rulesDialog);
    rulesDialog.addEventListener('click', (e) => { if (e.target === rulesDialog || e.target.closest('[data-close]')) rulesDialog.close(); });
  }
  rulesDialog.showModal();
}

/* ---------- Son de fin de minuteur ---------- */

const SOUND_KEY = 'fearless-teams.sound';
export const soundOn = () => store.get(SOUND_KEY, true) !== false;
export const setSound = (on) => store.set(SOUND_KEY, Boolean(on));
let audio = null;
export function chime() {
  if (!soundOn()) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    [660, 880].forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = f;
      o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.6);
      o.connect(g).connect(audio.destination);
      o.start(t + i * 0.18);
      o.stop(t + i * 0.18 + 0.65);
    });
  } catch { /* pas de son */ }
}

/* ---------- Pioche plein écran ---------- */

/**
 * Pioche une carte dans `pool` (ids) et l'affiche en grand, avec un minuteur facultatif et les règles d'or.
 * `onDraw(id)` est appelé à chaque carte tirée.
 */
export function openDraw({ pool, title = 'Pioche', seconds = 300, onDraw = null, start = null }) {
  let bag = [];
  let current = null;
  let timer = newTimer(seconds);
  let tick = null;
  let rang = false;
  const opener = document.activeElement;
  const el = document.createElement('div');
  el.className = 'draw';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="draw-top">
      <div><b>${esc(title)}</b> <span class="hint" data-left></span></div>
      <div class="btn-row">
        <button type="button" class="btn btn-quiet btn-small" data-rules>${ICON.shield} Règles d'or</button>
        <button type="button" class="icon-btn" data-close aria-label="Fermer la pioche">${ICON.close}</button>
      </div>
    </div>
    <div class="draw-stage" data-stage aria-live="polite"></div>
    <div class="draw-bar">
      <button type="button" class="btn btn-primary" data-next>${ICON.shuffle} Autre carte</button>
      <span class="btn-row">
        <button type="button" class="icon-btn" data-toggle aria-label="Lancer le minuteur">${ICON.play}</button>
        <span class="clock" data-clock>${formatClock(seconds)}</span>
        <button type="button" class="icon-btn" data-reset aria-label="Remettre le minuteur à zéro">${ICON.reset}</button>
      </span>
    </div>
    <div class="draw-rules" data-rules-box hidden><h2 style="margin-bottom:10px">Règles d'or</h2>${goldenRulesHtml()}</div>`;
  document.body.append(el);
  document.body.style.overflow = 'hidden';

  const $in = (s) => el.querySelector(s);
  const renderClock = () => {
    const left = remainingOf(timer, Date.now());
    const c = $in('[data-clock]');
    c.textContent = formatClock(left);
    c.classList.toggle('is-over', left < 0);
    $in('[data-toggle]').innerHTML = isRunning(timer) ? ICON.pause : ICON.play;
    $in('[data-toggle]').setAttribute('aria-label', isRunning(timer) ? 'Mettre le minuteur en pause' : 'Lancer le minuteur');
    if (left <= 0 && !rang && isRunning(timer)) { rang = true; chime(); }
  };
  const draw = (forced = null) => {
    let id = forced;
    if (!id) {
      const r = drawFrom(pool, bag, current);
      id = r.id;
      bag = r.bag;
    } else {
      bag = bag.filter((x) => x !== id);
    }
    current = id;
    if (!id) {
      $in('[data-stage]').innerHTML = '<p>Aucune carte dans cette sélection.</p>';
      return;
    }
    $in('[data-stage]').innerHTML = cardHtml(id, { cls: 'is-flipping', lazy: false });
    $in('[data-stage]').firstElementChild.setAttribute('role', 'img');
    $in('[data-stage]').firstElementChild.setAttribute('aria-label', `${CARD[id].name} (${FAMILY[CARD[id].family].name}) : ${CARD[id].prompt}`);
    $in('[data-left]').textContent = `· ${pool.length} carte${pool.length > 1 ? 's' : ''} dans la sélection`;
    timer = resetTimer(timer);
    rang = false;
    renderClock();
    onDraw?.(id);
  };
  const close = () => {
    clearInterval(tick);
    el.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    opener?.focus?.();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === ' ' && e.target === document.body) { e.preventDefault(); draw(); }
  };
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
    else if (e.target.closest('[data-next]')) draw();
    else if (e.target.closest('[data-rules]')) $in('[data-rules-box]').hidden = !$in('[data-rules-box]').hidden;
    else if (e.target.closest('[data-toggle]')) { timer = isRunning(timer) ? pauseTimer(timer, Date.now()) : startTimer(timer, Date.now()); renderClock(); }
    else if (e.target.closest('[data-reset]')) { timer = resetTimer(timer); rang = false; renderClock(); }
  });
  document.addEventListener('keydown', onKey);
  tick = setInterval(renderClock, 250);
  draw(start);
  $in('[data-next]').focus();
  return { close };
}

/* ---------- Thème, toast, copie, fichiers ---------- */

export function setupTheme(button = $('#theme-toggle')) {
  if (!button) return;
  const root = document.documentElement;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
  const update = () => {
    const label = current() === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre';
    button.setAttribute('aria-label', label);
    button.title = label;
  };
  button.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch { /* non mémorisé */ }
    update();
  });
  systemDark.addEventListener('change', update);
  update();
}

export function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 2800);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDate(iso) {
  if (!iso) return '';
  const [y, mo, d] = iso.split('-').map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Nom de fichier sans accents ni espaces. */
export function slugify(value, fallback) {
  return String(value || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || fallback;
}

export function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** QR code SVG d'une adresse (bibliothèque qrcode-generator), ou chaîne vide si indisponible. */
export function qrSvg(url, alt) {
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createSvgTag({ cellSize: 6, margin: 4, scalable: true, alt });
  } catch {
    return '';
  }
}

export function announce(message) {
  const live = $('#live');
  if (!live) return;
  live.textContent = '';
  requestAnimationFrame(() => { live.textContent = message; });
}

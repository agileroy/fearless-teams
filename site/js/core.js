// Logique pure (sans DOM) : filtres du jeu, tirage, minuteurs, sélection des cartes d'un atelier,
// encodage d'une Fearless Map. Testée avec Node.js (tests/core.test.mjs).

import { CARDS, CARD, FAMILY_IDS } from './cards.js?v=__VERSION__';
import { ZONE_IDS } from './workshops.js?v=__VERSION__';

/* ---------- Filtres ---------- */

/** Minuscules sans accents, pour la recherche. */
export function fold(value) {
  return String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Filtre normalisé : familles et niveaux valides, dans l'ordre du jeu ; vide = tout. */
export function normalizeFilter({ families, levels, query } = {}) {
  const fams = FAMILY_IDS.filter((f) => (families ?? []).includes(f));
  const lvls = [1, 2, 3].filter((l) => (levels ?? []).map(Number).includes(l));
  return {
    families: fams.length ? fams : [...FAMILY_IDS],
    levels: lvls.length ? lvls : [1, 2, 3],
    query: String(query ?? '').trim(),
  };
}

/** Cartes qui passent le filtre (familles, niveaux, recherche dans le nom, le sous-titre et la question). */
export function filterCards(filter, cards = CARDS) {
  const f = normalizeFilter(filter);
  const words = fold(f.query).split(/\s+/).filter(Boolean);
  return cards.filter((c) => {
    if (!f.families.includes(c.family) || !f.levels.includes(c.level)) return false;
    if (!words.length) return true;
    const hay = fold(`${c.name} ${c.subtitle} ${c.prompt}`);
    return words.every((w) => hay.includes(w));
  });
}

/* ---------- Tirage ---------- */

/** Mélange de Fisher-Yates (rng : fonction qui renvoie un nombre dans [0, 1[). */
export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pioche sans remise : chaque carte du paquet sort une fois avant qu'on rebatte.
 * `bag` : ids restant à piocher (peut contenir des cartes qui ne sont plus dans le paquet : elles sont ignorées).
 * Renvoie { id, bag } ; id null si le paquet est vide. Au rebattage, la carte précédente ne ressort pas tout de suite.
 */
export function drawFrom(pool, bag = [], previous = null, rng = Math.random) {
  const ids = pool.map((c) => (typeof c === 'string' ? c : c.id));
  if (!ids.length) return { id: null, bag: [] };
  let rest = bag.filter((id) => ids.includes(id));
  if (!rest.length) {
    rest = shuffle(ids, rng);
    if (rest.length > 1 && rest[rest.length - 1] === previous) {
      [rest[0], rest[rest.length - 1]] = [rest[rest.length - 1], rest[0]];
    }
  }
  const id = rest[rest.length - 1];
  return { id, bag: rest.slice(0, -1) };
}

/* ---------- Minuteur ---------- */

/** Minuteur arrêté, d'une durée en secondes. */
export const newTimer = (seconds) => ({ duration: Math.max(0, Math.round(seconds)), elapsed: 0, startedAt: null });

/** Secondes écoulées à l'instant `now` (ms). */
export const elapsedOf = (t, now) => t.elapsed + (t.startedAt == null ? 0 : Math.max(0, (now - t.startedAt) / 1000));

/** Secondes restantes (négatif quand le temps est dépassé). */
export const remainingOf = (t, now) => t.duration - elapsedOf(t, now);

export const isRunning = (t) => t.startedAt != null;
export const startTimer = (t, now) => (isRunning(t) ? t : { ...t, startedAt: now });
export const pauseTimer = (t, now) => (isRunning(t) ? { ...t, elapsed: elapsedOf(t, now), startedAt: null } : t);
export const resetTimer = (t) => ({ ...t, elapsed: 0, startedAt: null });
export const addTime = (t, seconds) => ({ ...t, duration: Math.max(0, t.duration + seconds) });

/** « 4:05 », « 12:00 », « -0:30 » (temps dépassé). */
export function formatClock(seconds) {
  const neg = seconds < 0;
  const s = Math.abs(neg ? Math.floor(seconds) : Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${neg ? '-' : ''}${m}:${String(r).padStart(2, '0')}`;
}

/** Timebox d'une étape en texte : « 5 min », « 10 à 20 min », ou le libellé de l'étape. */
export function stepDuration(step) {
  if (step.min == null) return step.label ?? '';
  return step.min === step.max ? `${step.min} min` : `${step.min} à ${step.max} min`;
}

/** Somme des timebox d'un atelier : { min, max } en minutes (étapes sans durée fixe ignorées). */
export function totalMinutes(workshop) {
  return workshop.steps.reduce((acc, s) => ({ min: acc.min + (s.min ?? 0), max: acc.max + (s.max ?? 0) }), { min: 0, max: 0 });
}

/* ---------- Cartes d'un atelier ---------- */

/**
 * Cartes proposées pour un atelier : les cartes recommandées par le guide d'abord (dans l'ordre du guide),
 * puis les autres cartes des familles et niveaux de l'atelier, dans l'ordre du jeu.
 */
export function workshopCards(workshop) {
  const sel = workshop.cards ?? {};
  const featured = (sel.ids ?? []).filter((id) => CARD[id]);
  const rest = filterCards({ families: sel.families, levels: sel.levels }).map((c) => c.id).filter((id) => !featured.includes(id));
  return { featured, rest, all: [...featured, ...rest] };
}

/** Ateliers dont le guide recommande nommément cette carte. */
export function workshopsFeaturing(cardId, workshops) {
  return workshops.filter((w) => (w.cards?.ids ?? []).includes(cardId));
}

/* ---------- Fearless Map ---------- */

/** Nombre maximum de comportements placés par une personne. */
export const MAX_PICKS = 15;

/** Placements { carte: zone } valides : cartes connues, zones connues, au plus MAX_PICKS, dans l'ordre du jeu. */
export function cleanPicks(picks, allowed = null) {
  const out = {};
  for (const c of CARDS) {
    const z = picks?.[c.id];
    if (!ZONE_IDS.includes(z)) continue;
    if (allowed && !allowed.includes(c.id)) continue;
    if (Object.keys(out).length >= MAX_PICKS) break;
    out[c.id] = z;
  }
  return out;
}

/** « ecoute:f,passion:d » : la carte d'une personne, sous forme de texte pour la base. */
export function encodeMap(picks) {
  return Object.entries(cleanPicks(picks)).map(([id, z]) => `${id}:${z}`).join(',');
}

/** Lecture prudente d'une carte encodée ; les éléments inconnus sont ignorés. */
export function decodeMap(text) {
  if (typeof text !== 'string' || !text) return {};
  const picks = {};
  for (const part of text.split(',')) {
    const [id, z] = part.split(':');
    if (CARD[id] && ZONE_IDS.includes(z) && !(id in picks)) picks[id] = z;
  }
  return cleanPicks(picks);
}

/** Placements regroupés par zone : { f: [ids], p: [...], d: [...], e: [...] }, dans l'ordre du jeu. */
export function byZone(picks) {
  const out = Object.fromEntries(ZONE_IDS.map((z) => [z, []]));
  for (const [id, z] of Object.entries(cleanPicks(picks))) out[z].push(id);
  return out;
}

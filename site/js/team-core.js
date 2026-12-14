// Séance d'équipe Fearless Map : logique pure (identifiants, données échangées avec Firebase, carte collective).
// Testée avec Node.js (tests/team-core.test.mjs). Les règles de database.rules.json appliquent
// les mêmes contraintes côté base (branche fearlessTeams).

import { CARD, CARDS, FAMILY_IDS } from './cards.js?v=__VERSION__';
import { ZONES, ZONE_IDS } from './workshops.js?v=__VERSION__';
import { encodeMap, decodeMap, filterCards, MAX_PICKS } from './core.js?v=__VERSION__';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function newId(length = 12) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('');
}

export const isSessionId = (v) => typeof v === 'string' && /^[a-z0-9]{12}$/.test(v);
export const isKey = (v) => typeof v === 'string' && /^[a-z0-9]{24}$/.test(v);

/** Familles et niveaux en texte pour la base : « devoile,ose » et « 123 ». */
function familiesText(families) {
  const list = FAMILY_IDS.filter((f) => (families ?? []).includes(f));
  return (list.length ? list : FAMILY_IDS).join(',');
}
function levelsText(levels) {
  const list = [1, 2, 3].filter((l) => (levels ?? []).map(Number).includes(l));
  return (list.length ? list : [1, 2, 3]).join('');
}

/** Fiche d'une séance, prête à écrire (createdAt est ajouté par le magasin). */
export function metaFor({ title, named, families, levels }) {
  return {
    title: String(title ?? '').trim().slice(0, 80),
    named: Boolean(named),
    families: familiesText(families),
    levels: levelsText(levels),
    closed: false,
  };
}

/** Lecture prudente d'une fiche venue de la base. */
export function readMeta(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.title !== 'string') return null;
  const families = FAMILY_IDS.filter((f) => String(raw.families ?? '').split(',').includes(f));
  const levels = [1, 2, 3].filter((l) => String(raw.levels ?? '').includes(String(l)));
  return {
    title: raw.title,
    named: raw.named === true,
    families: families.length ? families : [...FAMILY_IDS],
    levels: levels.length ? levels : [1, 2, 3],
    closed: raw.closed === true,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : null,
  };
}

/** Cartes proposées aux participants d'une séance (familles et niveaux choisis par l'animateur). */
export const sessionCards = (meta) => filterCards({ families: meta.families, levels: meta.levels }).map((c) => c.id);

/** Carte partagée par un participant (updatedAt est ajouté par le magasin). */
export function sharePayload({ name, picks }, named, allowed = null) {
  const kept = allowed ? Object.fromEntries(Object.entries(picks ?? {}).filter(([id]) => allowed.includes(id))) : picks;
  return {
    name: named ? String(name ?? '').trim().slice(0, 50) : '',
    map: encodeMap(kept),
  };
}

/** Lecture prudente d'une carte partagée ; null si elle est vide ou illisible. */
export function readParticipant(uid, raw) {
  if (!raw || typeof raw !== 'object') return null;
  const picks = decodeMap(raw.map);
  if (!Object.keys(picks).length) return null;
  return {
    uid,
    name: typeof raw.name === 'string' ? raw.name : '',
    picks,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  };
}

/** Liste des participants (objet de la base), triée par nom puis par date de partage. */
export function readParticipants(raw) {
  return Object.entries(raw ?? {})
    .map(([uid, value]) => readParticipant(uid, value))
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr') || a.updatedAt - b.updatedAt);
}

/**
 * Carte collective. Pour chaque comportement placé par au moins une personne :
 * - counts : nombre de personnes par zone ;
 * - total : nombre de personnes qui l'ont placé ;
 * - main : zone la plus citée (à égalité, l'ordre des zones départage) ;
 * - zones : zones où il apparaît (un même comportement peut être à plusieurs endroits) ;
 * - divergent : perceptions éloignées, c'est-à-dire placé à la fois en « Facilement » et en « Difficilement »,
 *   ou réparti sur au moins trois zones, ou sans zone majoritaire (au moins trois personnes).
 * Résultat trié du plus cité au moins cité, puis dans l'ordre du jeu.
 */
export function aggregateMap(participants) {
  const rows = new Map();
  for (const p of participants) {
    for (const [id, z] of Object.entries(p.picks)) {
      if (!CARD[id] || !ZONE_IDS.includes(z)) continue;
      if (!rows.has(id)) rows.set(id, { id, counts: Object.fromEntries(ZONE_IDS.map((k) => [k, 0])), total: 0 });
      const r = rows.get(id);
      r.counts[z] += 1;
      r.total += 1;
    }
  }
  const order = CARDS.map((c) => c.id);
  return [...rows.values()]
    .map((r) => {
      const zones = ZONE_IDS.filter((z) => r.counts[z] > 0);
      const main = ZONE_IDS.reduce((best, z) => (r.counts[z] > r.counts[best] ? z : best), ZONE_IDS[0]);
      const share = r.total ? r.counts[main] / r.total : 0;
      const divergent = (r.counts.f > 0 && r.counts.d > 0) || zones.length >= 3 || (r.total >= 3 && share <= 0.5);
      return { ...r, zones, main, share, divergent };
    })
    .sort((a, b) => b.total - a.total || order.indexOf(a.id) - order.indexOf(b.id));
}

/** Pour chaque zone, les comportements qui y ont été placés, avec le nombre de personnes, du plus cité au moins cité. */
export function collectiveZones(rows) {
  const out = Object.fromEntries(ZONE_IDS.map((z) => [z, []]));
  for (const r of rows) {
    for (const z of r.zones) out[z].push({ id: r.id, count: r.counts[z], total: r.total, divergent: r.divergent });
  }
  for (const z of ZONE_IDS) out[z].sort((a, b) => b.count - a.count);
  return out;
}

/** Synthèse texte de la séance, pour la copier dans un compte rendu. */
export function summaryText({ meta, participants, experiments = [], notes = '', date = '' }) {
  const rows = aggregateMap(participants);
  const zones = collectiveZones(rows);
  const lines = [`Fearless Map · ${meta.title}${date ? ` · ${date}` : ''}`, `${participants.length} carte${participants.length > 1 ? 's' : ''} partagée${participants.length > 1 ? 's' : ''}`, ''];
  for (const z of ZONES) {
    const list = zones[z.id];
    lines.push(`${z.name} :${list.length ? '' : ' (rien)'}`);
    for (const item of list) lines.push(`- ${CARD[item.id].name} (${item.count})`);
    lines.push('');
  }
  const gaps = rows.filter((r) => r.divergent);
  lines.push(`Écarts de perception :${gaps.length ? '' : ' aucun'}`);
  for (const r of gaps) {
    lines.push(`- ${CARD[r.id].name} : ${ZONES.filter((z) => r.counts[z.id]).map((z) => `${z.name} ${r.counts[z.id]}`).join(', ')}`);
  }
  const exps = experiments.filter((e) => e.card || e.how?.trim());
  lines.push('', `Expérimentations :${exps.length ? '' : ' aucune'}`);
  for (const e of exps) {
    const head = e.card && CARD[e.card] ? CARD[e.card].name : 'Expérimentation';
    const extra = [e.how?.trim(), e.review ? `réinspection le ${e.review}` : ''].filter(Boolean).join(' · ');
    lines.push(`- ${head}${extra ? ` : ${extra}` : ''}`);
  }
  if (notes.trim()) lines.push('', 'Notes :', notes.trim());
  return lines.join('\n');
}

/** Fichier .json d'une séance (sans prénom si la séance est anonyme). */
export function sessionRecord({ sid, meta, participants, experiments, notes, savedAt }) {
  return {
    app: 'fearless-teams',
    kind: 'fearless-map',
    version: 1,
    savedAt,
    session: { id: sid, title: meta.title, named: meta.named, families: meta.families, levels: meta.levels, createdAt: meta.createdAt },
    participants: participants.map((p) => ({ name: meta.named ? p.name : '', map: encodeMap(p.picks) })),
    experiments: experiments.map((e) => ({ card: e.card ?? '', how: e.how ?? '', review: e.review ?? '' })),
    notes,
  };
}

/** Relecture d'un fichier de séance ; null s'il n'est pas reconnu. */
export function readRecord(data) {
  if (!data || data.app !== 'fearless-teams' || data.kind !== 'fearless-map' || !data.session) return null;
  const meta = readMeta({ ...data.session, title: String(data.session.title ?? ''), families: (data.session.families ?? []).join?.(',') ?? data.session.families, levels: (data.session.levels ?? []).join?.('') ?? data.session.levels });
  if (!meta) return null;
  meta.named = data.session.named === true;
  const participants = (Array.isArray(data.participants) ? data.participants : [])
    .map((p, i) => readParticipant(`f${i}`, { name: meta.named ? p?.name : '', map: p?.map }))
    .filter(Boolean);
  const experiments = (Array.isArray(data.experiments) ? data.experiments : []).slice(0, 10).map((e, i) => ({
    id: `x${i}`,
    card: CARD[e?.card] ? e.card : '',
    how: typeof e?.how === 'string' ? e.how.slice(0, 500) : '',
    review: typeof e?.review === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.review) ? e.review : '',
  }));
  return { sid: typeof data.session.id === 'string' ? data.session.id : '', meta, participants, experiments, notes: typeof data.notes === 'string' ? data.notes : '' };
}

export { MAX_PICKS };

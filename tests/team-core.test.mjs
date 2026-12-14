import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newId, isSessionId, isKey, metaFor, readMeta, sharePayload, readParticipant, readParticipants,
  aggregateMap, collectiveZones, summaryText, sessionRecord, readRecord, sessionCards,
} from '../site/js/team-core.js';

const p = (name, picks, updatedAt = 0) => ({ uid: name, name, picks, updatedAt });

test('identifiants', () => {
  assert.ok(isSessionId(newId(12)));
  assert.ok(isKey(newId(24)));
  assert.ok(!isSessionId('ABC'));
});

test('fiche de séance', () => {
  const m = metaFor({ title: '  Équipe Orion ', named: 1, families: ['celebre', 'ose', 'x'], levels: [3, 1] });
  assert.deepEqual(m, { title: 'Équipe Orion', named: true, families: 'ose,celebre', levels: '13', closed: false });
  assert.deepEqual(metaFor({ title: 'x' }).families, 'devoile,ose,soutiens,celebre');
  assert.equal(metaFor({ title: 'x' }).levels, '123');
  const r = readMeta({ ...m, createdAt: 5 });
  assert.deepEqual(r.families, ['ose', 'celebre']);
  assert.deepEqual(r.levels, [1, 3]);
  assert.equal(readMeta(null), null);
  assert.equal(sessionCards(r).length, 30 - sessionCards({ families: ['ose', 'celebre'], levels: [2] }).length);
});

test('carte partagée : pas de prénom en séance anonyme, cartes hors séance retirées', () => {
  assert.deepEqual(sharePayload({ name: 'Lou', picks: { ecoute: 'f' } }, false), { name: '', map: 'ecoute:f' });
  assert.deepEqual(sharePayload({ name: ' Lou ', picks: { ecoute: 'f', passion: 'd' } }, true, ['passion']), { name: 'Lou', map: 'passion:d' });
  assert.equal(readParticipant('u', { name: 'x', map: '' }), null);
  const list = readParticipants({ b: { name: 'Zoé', map: 'ecoute:f' }, a: { name: 'Ali', map: 'passion:d' }, c: { name: 'X', map: 'nope' } });
  assert.deepEqual(list.map((x) => x.name), ['Ali', 'Zoé']);
});

test('carte collective et écarts de perception', () => {
  const people = [
    p('A', { ecoute: 'f', erreur: 'd', passion: 'f' }),
    p('B', { ecoute: 'f', erreur: 'f' }),
    p('C', { ecoute: 'f', erreur: 'p', gratitude: 'e' }),
  ];
  const rows = aggregateMap(people);
  assert.deepEqual(rows.map((r) => r.id), ['erreur', 'ecoute', 'passion', 'gratitude'], 'du plus cité au moins cité, puis ordre du jeu');
  const ecoute = rows.find((r) => r.id === 'ecoute');
  assert.equal(ecoute.main, 'f');
  assert.equal(ecoute.divergent, false);
  const erreur = rows.find((r) => r.id === 'erreur');
  assert.equal(erreur.divergent, true, 'à la fois facile et difficile');
  assert.deepEqual(erreur.zones, ['f', 'p', 'd']);
  const zones = collectiveZones(rows);
  assert.deepEqual(zones.f.map((x) => x.id), ['ecoute', 'erreur', 'passion']);
  assert.deepEqual(zones.d.map((x) => x.id), ['erreur'], 'un comportement apparaît dans chaque zone où il a été placé');
  assert.equal(aggregateMap([]).length, 0);
});

test('pas de zone majoritaire = écart', () => {
  const rows = aggregateMap([p('A', { ecoute: 'p' }), p('B', { ecoute: 'e' }), p('C', { ecoute: 'p' }), p('D', { ecoute: 'e' })]);
  assert.equal(rows[0].divergent, true);
});

test('synthèse texte', () => {
  const text = summaryText({
    meta: { title: 'Orion' },
    participants: [p('A', { ecoute: 'f', erreur: 'd' }), p('B', { erreur: 'f' })],
    experiments: [{ card: 'erreur', how: 'Partager une erreur au daily', review: '2027-01-10' }],
    notes: 'Bonne énergie',
    date: '14 décembre 2026',
  });
  assert.match(text, /Fearless Map · Orion · 14 décembre 2026/);
  assert.match(text, /2 cartes partagées/);
  assert.match(text, /Facilement :\n- Erreur \(1\)\n- Écoute \(1\)/);
  assert.match(text, /Écarts de perception :\n- Erreur : Facilement 1, Difficilement 1/);
  assert.match(text, /- Erreur : Partager une erreur au daily · réinspection le 2027-01-10/);
  assert.match(text, /Notes :\nBonne énergie/);
});

test('fichier de séance : aller-retour, sans prénom en anonyme', () => {
  const meta = { title: 'Orion', named: false, families: ['ose'], levels: [1, 2], createdAt: 1 };
  const rec = sessionRecord({ sid: 'abc', meta, participants: [p('Lou', { curiosite: 'f' })], experiments: [{ card: 'curiosite', how: 'x', review: '' }], notes: 'n', savedAt: 'now' });
  assert.equal(rec.participants[0].name, '');
  const back = readRecord(JSON.parse(JSON.stringify(rec)));
  assert.equal(back.meta.title, 'Orion');
  assert.deepEqual(back.meta.families, ['ose']);
  assert.deepEqual(back.meta.levels, [1, 2]);
  assert.deepEqual(back.participants[0].picks, { curiosite: 'f' });
  assert.equal(back.experiments[0].card, 'curiosite');
  assert.equal(readRecord({ app: 'autre' }), null);
});

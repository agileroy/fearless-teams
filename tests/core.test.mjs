import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fold, filterCards, normalizeFilter, drawFrom, shuffle, newTimer, startTimer, pauseTimer, remainingOf, resetTimer,
  addTime, formatClock, stepDuration, totalMinutes, workshopCards, encodeMap, decodeMap, cleanPicks, byZone, MAX_PICKS,
} from '../site/js/core.js';
import { CARDS } from '../site/js/cards.js';
import { WORKSHOP } from '../site/js/workshops.js';

const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };

test('recherche sans accents', () => {
  assert.equal(fold('  Éléphant '), 'elephant');
  assert.deepEqual(filterCards({ query: 'elephant' }).map((c) => c.id), ['elephant-dans-la-piece']);
  assert.ok(filterCards({ query: 'je ne sais pas' }).some((c) => c.id === 'incertitude'), 'cherche aussi dans la question');
});

test('filtre par familles et niveaux ; vide = tout', () => {
  assert.equal(filterCards({}).length, 60);
  assert.equal(filterCards({ families: ['ose'] }).length, 15);
  const warm = filterCards({ families: ['soutiens'], levels: [1] });
  assert.ok(warm.length > 0 && warm.every((c) => c.family === 'soutiens' && c.level === 1));
  assert.deepEqual(normalizeFilter({ families: ['x', 'celebre', 'devoile'], levels: ['3', 9] }).families, ['devoile', 'celebre']);
  assert.deepEqual(normalizeFilter({ levels: ['3', 9] }).levels, [3]);
});

test('tirage sans remise : chaque carte une fois avant de rebattre', () => {
  const pool = CARDS.slice(0, 5);
  let bag = [];
  let prev = null;
  const seen = [];
  for (let i = 0; i < 5; i += 1) {
    const r = drawFrom(pool, bag, prev);
    seen.push(r.id);
    bag = r.bag;
    prev = r.id;
  }
  assert.equal(new Set(seen).size, 5);
  assert.deepEqual(bag, []);
  for (let i = 0; i < 30; i += 1) {
    const r = drawFrom(pool, [], prev);
    assert.notEqual(r.id, prev, 'au rebattage, la carte précédente ne ressort pas tout de suite');
  }
  assert.equal(drawFrom([], [], null).id, null);
  assert.equal(drawFrom(['a'], [], 'a').id, 'a', 'un paquet d\'une carte la redonne');
  assert.deepEqual(shuffle([1, 2, 3], seq(0)).sort(), [1, 2, 3]);
});

test('le tirage ignore les cartes sorties du paquet (filtre changé)', () => {
  const r = drawFrom(['a', 'b'], ['zz', 'a'], null);
  assert.equal(r.id, 'a');
});

test('minuteur', () => {
  let t = newTimer(300);
  assert.equal(remainingOf(t, 1000), 300);
  t = startTimer(t, 0);
  assert.equal(remainingOf(t, 60_000), 240);
  t = pauseTimer(t, 60_000);
  assert.equal(remainingOf(t, 999_999), 240, 'en pause, le temps ne s\'écoule pas');
  t = startTimer(t, 100_000);
  assert.equal(remainingOf(t, 400_000), -60);
  assert.equal(formatClock(remainingOf(t, 400_000)), '-1:00');
  t = addTime(resetTimer(t), 60);
  assert.equal(remainingOf(t, 0), 360);
  assert.equal(formatClock(65.2), '1:06');
  assert.equal(formatClock(0), '0:00');
});

test('durées des étapes et des ateliers', () => {
  assert.equal(stepDuration({ min: 5, max: 5 }), '5 min');
  assert.equal(stepDuration({ min: 10, max: 20 }), '10 à 20 min');
  assert.equal(stepDuration({ min: null, max: null, label: 'tout au long' }), 'tout au long');
  assert.deepEqual(totalMinutes(WORKSHOP['fearless-map']), { min: 45, max: 60 });
  assert.deepEqual(totalMinutes(WORKSHOP['safe-and-bold']), { min: 60, max: 60 });
});

test('cartes d\'un atelier : les recommandées d\'abord', () => {
  const ff = workshopCards(WORKSHOP['fail-forward']);
  assert.deepEqual(ff.featured, ['erreur', 'echec', 'droit-a-l-erreur', 'non-jugement', 'humilite', 'fail-forward']);
  assert.ok(ff.rest.every((id) => !ff.featured.includes(id)));
  assert.equal(ff.all.length, ff.featured.length + ff.rest.length);
  assert.equal(workshopCards(WORKSHOP['fearless-map']).all.length, 60);
  assert.equal(workshopCards(WORKSHOP['safety-simulator']).all.length, 15);
});

test('encodage d\'une Fearless Map', () => {
  const picks = { passion: 'd', ecoute: 'f', inconnue: 'f', gratitude: 'z' };
  assert.equal(encodeMap(picks), 'passion:d,ecoute:f');
  assert.deepEqual(decodeMap('ecoute:f,passion:d,ecoute:p,x:f,bad'), { passion: 'd', ecoute: 'f' });
  assert.deepEqual(decodeMap(42), {});
  assert.deepEqual(byZone({ ecoute: 'f', passion: 'f', erreur: 'e' }), { f: ['passion', 'ecoute'], p: [], d: [], e: ['erreur'] });
  const many = Object.fromEntries(CARDS.slice(0, 30).map((c) => [c.id, 'p']));
  assert.equal(Object.keys(cleanPicks(many)).length, MAX_PICKS);
  assert.deepEqual(cleanPicks({ ecoute: 'f', passion: 'd' }, ['ecoute']), { ecoute: 'f' });
  assert.ok(encodeMap(many).length <= 600, 'tient dans la limite de la base');
});

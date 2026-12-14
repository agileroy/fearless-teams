import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CARDS, FAMILIES, LEVELS, GOLDEN_RULES } from '../site/js/cards.js';
import { WORKSHOPS, ZONES, JOURNEY, WORKSHOP } from '../site/js/workshops.js';

const asset = (p) => new URL(`../site/${p}`, import.meta.url);

test('60 cartes, 15 par famille, ids uniques et niveaux 1 à 3', () => {
  assert.equal(CARDS.length, 60);
  for (const f of FAMILIES) assert.equal(CARDS.filter((c) => c.family === f.id).length, 15, f.id);
  assert.equal(new Set(CARDS.map((c) => c.id)).size, 60);
  for (const c of CARDS) {
    assert.ok([1, 2, 3].includes(c.level), c.id);
    assert.match(c.id, /^[a-z-]{2,30}$/, c.id);
    assert.ok(c.name && c.subtitle && c.prompt, c.id);
  }
  assert.equal(LEVELS.length, 3);
  assert.equal(GOLDEN_RULES.length, 6);
});

test('les exemples de niveaux du guide sont respectés', () => {
  const level = Object.fromEntries(CARDS.map((c) => [c.id, c.level]));
  for (const id of ['passion', 'curiosite', 'gratitude']) assert.equal(level[id], 1, id);
  for (const id of ['erreur', 'effet-miroir', 'humilite']) assert.equal(level[id], 2, id);
  for (const id of ['exclusion', 'sans-filtre', 'protection']) assert.equal(level[id], 3, id);
});

test('chaque carte a sa vignette et sa carte entière', () => {
  for (const c of CARDS) {
    assert.ok(existsSync(asset(`img/cards/${c.id}.webp`)), `vignette ${c.id}`);
    assert.ok(existsSync(asset(`img/full/${c.id}.webp`)), `carte ${c.id}`);
  }
});

test('dix ateliers cohérents', () => {
  assert.equal(WORKSHOPS.length, 10);
  const ids = new Set(CARDS.map((c) => c.id));
  for (const w of WORKSHOPS) {
    assert.ok(w.steps.length >= 4, w.id);
    assert.ok(w.questions.length >= 3, w.id);
    assert.ok(ids.has(w.illustration), `${w.id} illustration`);
    for (const id of w.cards.ids ?? []) assert.ok(ids.has(id), `${w.id} → ${id}`);
    for (const s of w.steps) {
      assert.ok(s.min == null || (s.min > 0 && s.max >= s.min), `${w.id} ${s.title}`);
      assert.ok(s.min != null || s.label, `${w.id} ${s.title} : durée ou libellé`);
    }
  }
  assert.deepEqual(ZONES.map((z) => z.id), ['f', 'p', 'd', 'e']);
  for (const [, id] of JOURNEY) assert.ok(WORKSHOP[id], id);
});

test('les vidéos de présentation ont leur fichier, leur aperçu et leurs sous-titres', () => {
  const withVideo = WORKSHOPS.filter((w) => w.video);
  assert.ok(withVideo.length >= 1);
  for (const w of withVideo) {
    for (const ext of ['mp4', 'jpg', 'vtt']) assert.ok(existsSync(asset(`video/${w.video.id}.${ext}`)), `${w.id} .${ext}`);
  }
});

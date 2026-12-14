import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARDS } from '../site/js/cards.js';
import { metaFor, sharePayload } from '../site/js/team-core.js';
import { encodeMap, MAX_PICKS } from '../site/js/core.js';
import { mergeRules } from '../scripts/merge-rules.mjs';

const file = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));
const rules = file.rules;
const branch = rules.fearlessTeams;

test('le fichier ne contient que la branche fearlessTeams, tout le reste est fermé', () => {
  assert.ok(branch);
  assert.deepEqual(Object.keys(rules).sort(), ['.read', '.write', 'fearlessTeams']);
  assert.equal(rules['.read'], false);
  assert.equal(rules['.write'], false);
  const text = JSON.stringify(branch);
  assert.ok(!text.includes('movingMotivators') && !text.includes('managerFears'), 'aucune règle ne pointe vers les autres outils');
});

test('rien n\'est lisible en bloc : ni les clés, ni la liste des séances', () => {
  assert.equal(branch['.read'], undefined);
  assert.equal(branch.keys['.read'], undefined);
  assert.equal(branch.keys.$sid['.read'], undefined);
  assert.equal(branch.sessions['.read'], undefined);
  assert.equal(branch.sessions.$sid['.read'], undefined);
});

test('un participant ne lit que sa carte ; l\'animateur lit tout', () => {
  const participants = branch.sessions.$sid.participants;
  assert.match(participants['.read'], /owners'\)\.child\(auth\.uid\)\.exists\(\)/);
  assert.equal(participants.$uid['.read'], 'auth != null && auth.uid === $uid');
  assert.match(participants.$uid['.write'], /auth\.uid === \$uid/);
  assert.match(participants.$uid['.write'], /meta\/closed'\)\.val\(\) === false/, 'séance fermée : plus de partage');
});

test('devenir animateur exige la clé de la séance', () => {
  const owner = branch.sessions.$sid.owners.$uid;
  assert.equal(owner['.write'], 'auth != null && auth.uid === $uid && newData.exists()');
  assert.match(owner['.validate'], /child\('keys'\)\.child\(\$sid\)\.val\(\)/);
});

test('chaque champ écrit par l\'application a sa règle de validation', () => {
  const meta = branch.sessions.$sid.meta;
  for (const field of Object.keys(metaFor({ title: 'x', named: true }))) assert.ok(meta[field]?.['.validate'], `meta/${field}`);
  assert.ok(meta.createdAt['.validate']);
  const part = branch.sessions.$sid.participants.$uid;
  for (const field of Object.keys(sharePayload({ name: 'a', picks: { ecoute: 'f' } }, true))) assert.ok(part[field]?.['.validate'], `participants/${field}`);
  assert.ok(part.updatedAt['.validate']);
  assert.equal(part.$other['.validate'], false);
  assert.equal(meta.$other['.validate'], false);
});

/** Traduit une expression régulière des règles (/…/) en RegExp JavaScript. */
const ruleRegex = (expr) => new RegExp(expr.match(/matches\(\/(.+?)\/\)/)[1]);

test('les valeurs produites par l\'application passent les expressions des règles', () => {
  const meta = branch.sessions.$sid.meta;
  const fam = ruleRegex(meta.families['.validate']);
  const lvl = ruleRegex(meta.levels['.validate']);
  for (const fields of [{}, { families: ['ose'] }, { families: ['devoile', 'celebre'], levels: [2, 3] }, { levels: [1] }]) {
    const m = metaFor({ title: 't', ...fields });
    assert.match(m.families, fam);
    assert.match(m.levels, lvl);
  }
  const map = ruleRegex(branch.sessions.$sid.participants.$uid.map['.validate']);
  const full = Object.fromEntries(CARDS.slice(0, MAX_PICKS).map((c) => [c.id, 'e']));
  assert.match(encodeMap(full), map);
  for (const c of CARDS) assert.match(encodeMap({ [c.id]: 'f' }), map, c.id);
  assert.doesNotMatch('', map, 'une carte vide ne se partage pas');
  assert.ok(encodeMap(Object.fromEntries(CARDS.map((c) => [c.id, 'd']))).length <= 600);
});

test('nom, familles et niveaux ne changent plus une fois la séance créée', () => {
  const meta = branch.sessions.$sid.meta;
  for (const f of ['named', 'families', 'levels']) assert.match(meta[f]['.validate'], /newData\.val\(\) === data\.val\(\)/, f);
});

test('fusion avec les règles des deux autres outils', () => {
  const others = [
    { rules: { '.read': false, '.write': false, movingMotivators: { x: 1 } } },
    { rules: { '.read': false, '.write': false, managerFears: { y: 1 } } },
  ];
  const merged = mergeRules([file, ...others]);
  assert.deepEqual(Object.keys(merged.rules).sort(), ['.read', '.write', 'fearlessTeams', 'managerFears', 'movingMotivators']);
  assert.deepEqual(merged.rules.fearlessTeams, branch);
  assert.throws(() => mergeRules([file, { rules: { '.read': true, '.write': false } }]));
});

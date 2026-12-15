import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// L'accueil présente le jeu en une minute : vidéo, aperçu et sous-titres publiés avec le site.
test("la vidéo de présentation de l'accueil a sa vidéo, son aperçu et ses sous-titres", () => {
  const page = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  for (const f of ['mp4', 'jpg', 'vtt']) {
    assert.match(page, new RegExp(`video/presentation\\.${f}`));
    assert.ok(existsSync(new URL(`../site/video/presentation.${f}`, import.meta.url)), f);
  }
});

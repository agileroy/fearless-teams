# Vidéos des ateliers (sources)

Vidéos de présentation en motion design des dix ateliers, publiées dans `site/video/` (`.mp4`, aperçu `.jpg`, sous-titres `.vtt`)
et déclarées dans `site/js/workshops.js` (`video: { id, duration }`). Ce dossier n'est pas publié.

La méthode complète, avec toutes les vérifications, est dans `METHODE.md` (le même contenu que le skill `fearless-video`).

- `workshop.html` + `specs.js` : animation générique, une scène par réplique, pour les ateliers 3 à 10 ;
  `fearless-minute.html` et `circle-of-trust.html` : les deux premières vidéos, animées à la main.
- `*.vo.json` : textes de la voix off ; `voice.py` : voix XTTS vérifiée par transcription ;
  `produce.py` : durées, rendu, mixage, contrôles, publication ; `render.py`, `music.py`, `mix2.py`, `setup.sh`.

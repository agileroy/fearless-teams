# Vidéos des ateliers (sources)

Vidéos de présentation en motion design, publiées dans `site/video/` (`.mp4`, aperçu `.jpg`, sous-titres `.vtt`).
Ce dossier n'est pas publié.

- `fearless-minute.html`, `circle-of-trust.html` : l'animation, une page 1920 × 1080 pilotée image par image (`renderAt(scène, t)`).
  Elle attend à côté d'elle `app.css`, `fonts/` et `img/` copiés depuis `site/`.
- `render.py` : rend chaque scène en .mp4 (Playwright + ffmpeg) ; `PAGE`, `PFX`, `DURS` en variables d'environnement.
- `vo_gen.py` : voix off XTTS-v2 (voix « Ana Florence ») ; plusieurs prises par phrase, vérifiées par transcription
  (Whisper), on garde la plus fidèle, puis on raccourcit les pauses de plus de 0,22 s. Texte : `*.vo.json`.
  Licence XTTS-v2 : Coqui Public Model License (usage non commercial).
- `music.py` : musique de fond synthétisée (aucun droit) ; `mix2.py` : voix + musique baissée sous la voix, assemblage final.
- `publish.py` : copie la vidéo dans `site/video/` avec son aperçu et ses sous-titres (`*_shown.json`).

Méthode : vérifier quelques images clés, rendre, transcrire la piste voix pour contrôler chaque phrase, puis publier.

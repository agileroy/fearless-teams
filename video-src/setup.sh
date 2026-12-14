#!/usr/bin/env bash
# Prépare l'environnement de fabrication des vidéos d'ateliers Fearless Teams.
# Usage : setup.sh <chemin du dépôt fearless-teams> [dossier de travail]
# Réseau : Hugging Face doit être autorisé (huggingface.co et *.hf.co) pour télécharger XTTS-v2 et Whisper.
set -euo pipefail
REPO="$(cd "$1" && pwd)"; WORK="${2:-$PWD/video-work}"
HERE="$(cd "$(dirname "$0")" && pwd)"
command -v sox >/dev/null || { apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq sox >/dev/null; }
command -v ffmpeg >/dev/null || { echo "ffmpeg manquant"; exit 1; }
python3 -c "import TTS" 2>/dev/null || pip install --break-system-packages -q torch torchaudio "coqui-tts[codec]" "transformers>=4.57,<4.58"
python3 -c "import faster_whisper" 2>/dev/null || pip install --break-system-packages -q faster-whisper
python3 -c "import playwright" 2>/dev/null || { pip install --break-system-packages -q playwright && python3 -m playwright install chromium; }
mkdir -p "$WORK/vo" "$WORK/img/cards" "$WORK/fonts"
cp "$REPO/site/app.css" "$WORK/"; cp "$REPO/site/fonts/"* "$WORK/fonts/"; cp "$REPO/site/img/cards/"*.webp "$WORK/img/cards/"
cp "$HERE/workshop.html" "$HERE/music.py" "$HERE/mix2.py" "$WORK/"
[ -f "$WORK/specs.js" ] || cp "$HERE/specs.js" "$WORK/"
# données des cartes, lues dans le site
( cd "$REPO" && node -e "
import('./site/js/cards.js').then(m=>{const o={};for(const c of m.CARDS){o[c.id]=[c.family,m.FAMILY[c.family].name.toUpperCase(),c.name,c.subtitle,c.prompt,c.level];}
require('fs').writeFileSync('$WORK/cards-data.js','window.CARDS='+JSON.stringify(o)+';');console.log(Object.keys(o).length+' cartes');})" )
# signature de fin, commune à toutes les vidéos
[ -f "$WORK/vo/brand.vo.json" ] || echo '[[["en","Fearless Teams."],["fr","Un jeu de Jean-Christophe Pagèsse."]]]' > "$WORK/vo/brand.vo.json"
echo "Prêt : $WORK"
echo "export FT_REPO=$REPO FT_WORK=$WORK COQUI_TOS_AGREED=1"

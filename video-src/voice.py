# Voix off XTTS vérifiée pour plusieurs ateliers, modèle chargé une fois.
# Usage : voice.py atelier1 atelier2 ...  (lit $FT_WORK/vo/<atelier>.vo.json : une réplique par scène, en morceaux [langue, texte])
import json, subprocess, sys, difflib, re, unicodedata, os
import numpy as np, soundfile as sf, scipy.signal as sg, torch
from num2words import num2words
from TTS.api import TTS
from faster_whisper import WhisperModel
folder = os.path.join(os.environ.get('FT_WORK', os.getcwd()), 'vo'); names = sys.argv[1:]; SPK = 'Ana Florence'
tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2"); asr = WhisperModel("small", device="cpu", compute_type="int8")
def norm(s, lang):
    s = re.sub(r'\d+', lambda m: ' ' + num2words(int(m.group()), lang=lang) + ' ', s)
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = s.replace('-', ' ')
    return [w.rstrip('s') for w in re.sub(r'[^a-z ]+', ' ', s).split()]  # pluriels muets ignorés
def transcribe(x, lang):
    segs, _ = asr.transcribe(sg.resample_poly(x, 16000, 24000).astype(np.float32), language=lang, word_timestamps=True)
    words = [w for s in segs for w in s.words]
    return ''.join(w.word for w in words).strip(), words
def tighten(x, sr, words, maxgap=0.22):
    keep = []; pos = 0
    for k in range(len(words) - 1):
        g0, g1 = words[k].end, words[k + 1].start
        if g1 - g0 > maxgap + 0.05:
            mid = (g0 + g1) / 2; c0 = int((mid - maxgap / 2) * sr); c1 = int((mid + maxgap / 2) * sr)
            keep.append(x[pos:c0]); pos = c1
    keep.append(x[pos:]); out = keep[0]; f = int(0.012 * sr)
    for seg in keep[1:]:
        if len(out) > f and len(seg) > f:
            r = np.linspace(0, 1, f); out = np.concatenate([out[:-f], out[-f:] * (1 - r) + seg[:f] * r, seg[f:]])
        else: out = np.concatenate([out, seg])
    return out
dur = lambda f: float(subprocess.check_output(['soxi', '-D', f]).decode())
for name in names:
    TEXT = json.load(open(f'{folder}/{name}.vo.json')); lines = []
    for i, parts in enumerate(TEXT):
        pieces = []
        for j, (lang, say) in enumerate(parts):
            best = None
            for t in range(6):
                torch.manual_seed(1000 + 17 * t + 7 * i + j)
                w = np.array(tts.tts(text=say, speaker=SPK, language=lang, split_sentences=False, temperature=0.55 if t < 3 else 0.4, speed=1.05), dtype=np.float32)
                txt, words = transcribe(w, lang)
                sim = difflib.SequenceMatcher(None, norm(txt, lang), norm(say, lang)).ratio()
                gaps = sum(1 for k in range(len(words) - 1) if words[k + 1].start - words[k].end > 0.35)
                if best is None or sim - 0.02 * gaps > best[0]: best = (sim - 0.02 * gaps, w, words, txt, sim, t)
                if sim >= 0.95: break
            _, w, words, txt, sim, t = best
            w = tighten(w, 24000, words)
            raw = f'{folder}/{name}_{i}_{j}.wav'; sf.write(raw, w, 24000)
            trim = raw.replace('.wav', '_t.wav')
            subprocess.run(['sox', raw, '-r', '48000', trim, 'silence', '1', '0.02', '0.2%', 'reverse', 'silence', '1', '0.02', '0.2%', 'reverse', 'pad', '0.02', '0.05'], check=True)
            pieces.append(trim)
            print(f'{name} {i}.{j} sim={sim:.2f} (essai {t}) « {txt} »', flush=True)
        out = f'{folder}/{name}_line{i}.wav'; args = []
        for k, p in enumerate(pieces):
            args.append(p)
            if k < len(pieces) - 1: args.append('|sox -n -r 48000 -c 1 -p trim 0 0.3')
        subprocess.run(['sox'] + args + [out, 'norm', '-3'], check=True)
        lines.append({'file': out, 'dur': round(dur(out), 2), 'parts': [round(dur(p), 2) for p in pieces]})
    json.dump(lines, open(f'{folder}/{name}_lines.json', 'w'), indent=1)
    print(f'== {name} terminé', [l['dur'] for l in lines], flush=True)

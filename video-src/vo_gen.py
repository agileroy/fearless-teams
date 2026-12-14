# Voix off XTTS vérifiée : pour chaque morceau, plusieurs prises transcrites par Whisper, on garde la plus fidèle,
# puis on raccourcit les pauses trop longues. Usage : vo_gen.py text.json prefixe [voix]
import json, subprocess, sys, difflib, re, unicodedata
import numpy as np, soundfile as sf, scipy.signal as sg, torch
from TTS.api import TTS
from faster_whisper import WhisperModel
TEXT = json.load(open(sys.argv[1])); tag = sys.argv[2]; SPK = sys.argv[3] if len(sys.argv) > 3 else 'Ana Florence'
tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2"); asr = WhisperModel("small", device="cpu", compute_type="int8")
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]+', ' ', s).split()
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
lines = []
for i, parts in enumerate(TEXT):
    pieces = []
    for j, (lang, say, expect) in enumerate(parts):
        best = None
        for t in range(6):
            torch.manual_seed(1000 + 17 * t + 7 * i + j)
            w = np.array(tts.tts(text=say, speaker=SPK, language=lang, split_sentences=False, temperature=0.55 if t < 3 else 0.4, speed=1.05), dtype=np.float32)
            txt, words = transcribe(w, lang)
            sim = difflib.SequenceMatcher(None, norm(txt), norm(expect)).ratio()
            gaps = sum(1 for k in range(len(words) - 1) if words[k + 1].start - words[k].end > 0.35)
            print(f'  {i}.{j} essai {t}: sim={sim:.2f} pauses={gaps} « {txt} »', flush=True)
            if best is None or sim - 0.02 * gaps > best[0]: best = (sim - 0.02 * gaps, w, words, txt, sim)
            if sim >= 0.97: break
        _, w, words, txt, sim = best
        w = tighten(w, 24000, words)
        raw = f'{tag}_{i}_{j}.wav'; sf.write(raw, w, 24000)
        trim = f'{tag}_{i}_{j}_t.wav'
        subprocess.run(['sox', raw, '-r', '48000', trim, 'silence', '1', '0.02', '0.2%', 'reverse', 'silence', '1', '0.02', '0.2%', 'reverse', 'pad', '0.02', '0.05'], check=True)
        pieces.append(trim); print(f'{i}.{j} retenu: sim={sim:.2f} « {txt} »', flush=True)
    name = f'{tag}_line{i}.wav'
    args = []
    for k, p in enumerate(pieces):
        args.append(p)
        if k < len(pieces) - 1: args.append('|sox -n -r 48000 -c 1 -p trim 0 0.25')
    subprocess.run(['sox'] + args + [name, 'norm', '-3'], check=True)
    d = float(subprocess.check_output(['soxi', '-D', name]).decode())
    lines.append({'file': f'{__import__("os").getcwd()}/{name}', 'dur': round(d, 2)})
json.dump(lines, open(f'{tag}_lines.json', 'w'), indent=1)
print([l['dur'] for l in lines])

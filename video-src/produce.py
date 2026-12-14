# Pour un atelier dont la voix off est prête : durées calées sur la voix, rendu, mixage,
# transcription de contrôle, puis publication dans le site (vidéo, aperçu, sous-titres, fiche).
# Usage : produce.py <atelier> [--no-publish]      Variables : FT_WORK, FT_REPO
import json, subprocess, sys, os, re, difflib, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get('FT_WORK', os.getcwd()); REPO = os.environ['FT_REPO']; VO = os.path.join(WORK, 'vo')
name = sys.argv[1]; publish = '--no-publish' not in sys.argv
os.chdir(WORK)
lines = json.load(open(f'{VO}/{name}_lines.json')); text = json.load(open(f'{VO}/{name}.vo.json'))
brand = json.load(open(f'{VO}/brand_lines.json'))[0]
kinds = json.loads(subprocess.check_output(['node', '-e', f"global.window={{}};require('{WORK}/specs.js');console.log(JSON.stringify(window.SPECS['{name}'].scenes.map(s=>s.kind)))"]).decode())
assert len(kinds) == len(lines), f'{len(kinds)} scènes pour {len(lines)} répliques : une réplique par scène'

# 1. durées : chaque scène dure au moins le temps de sa réplique, plus un temps de respiration
durs, offs, timing = [], [], {}
for i, (k, l) in enumerate(zip(kinds, lines)):
    d = l['dur']
    if k == 'title': o = .9; D = max(5.5, o + d + .8)
    elif k == 'principle': o = .4; D = max(6.2, o + d + .9)
    elif k == 'step': o = .4; D = max(5.8, o + d + 1.0)
    elif k == 'vigilance':
        o = .7; D = o + d + 1.0
        # la 2e phrase apparaît à l'écran quand la voix la prononce
        timing[i] = {'h1': o + .05, 'h2': o + l['parts'][0] + .3 if len(l['parts']) > 1 else o + d * .55}
    else:  # end : variantes dites, puis rideau, puis signature
        o = .3; E = o + d + .35; timing[i] = {'E': round(E, 2)}; D = E + .7 + brand['dur'] + 1.3
    durs.append(round(D, 2)); offs.append(o)
print('durées', durs, 'total', round(sum(durs), 1), 's')

# 2. rendu de chaque scène, puis assemblage
env = dict(os.environ, PFX=f'{name}-', DURS=json.dumps(durs), TIMING=json.dumps(timing))
subprocess.run(['python3', f'{HERE}/render.py', 'full', name], env=env, check=True)
open(f'{name}_list.txt', 'w').write(''.join(f"file '{name}-{i}.mp4'\n" for i in range(len(durs))))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{name}_list.txt', '-c', 'copy', f'{name}_silent.mp4'], check=True)

# 3. mixage : voix placées dans leurs scènes, musique baissée sous la voix
final = [{'scene': i, 'offset': offs[i], 'file': l['file'], 'dur': l['dur']} for i, l in enumerate(lines)]
last = len(lines) - 1
final.append({'scene': last, 'offset': timing[last]['E'] + .7, 'file': brand['file'], 'dur': brand['dur']})
json.dump(final, open(f'{name}_final.json', 'w'), indent=1)
out = f'{name}.mp4'
subprocess.run(['python3', 'mix2.py', f'{name}_final.json', json.dumps(durs), f'{name}_silent.mp4', out], check=True)

# 4. contrôles : chaque réplique dans sa scène, et transcription de toute la piste voix
starts = [sum(durs[:i]) for i in range(len(durs))]
for f in final:
    a = starts[f['scene']] + f['offset']; b = a + f['dur']; e = starts[f['scene']] + durs[f['scene']]
    assert b <= e + 1e-6, f'réplique hors de sa scène : {f}'
print('contrôle : chaque réplique tombe dans sa scène')
from faster_whisper import WhisperModel
import soundfile as sf, scipy.signal as sg, numpy as np
x, sr = sf.read('voice.wav', dtype='float32'); x = x.mean(1)
segs = list(WhisperModel('small', device='cpu', compute_type='int8').transcribe(sg.resample_poly(x, 16000, sr).astype(np.float32), language='fr')[0])
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return [w.rstrip('s') for w in re.sub(r'[^a-z ]+', ' ', s).split()]
want = ' '.join(t for parts in text for _, t in parts) + ' Fearless Teams. Un jeu de Jean-Christophe Pagès.'
fid = difflib.SequenceMatcher(None, norm(' '.join(s.text for s in segs)), norm(want)).ratio()
print(f'contrôle : fidélité de la voix {fid:.1%} (au-dessus de 90 % : bon ; en dessous, réécouter les répliques signalées)')
for s in segs: print(f'  {s.start:5.1f}-{s.end:5.1f} {s.text}')
if not publish: sys.exit(0)

# 5. publication : vidéo, aperçu, sous-titres, et déclaration dans la fiche de l'atelier
dst = f'{REPO}/site/video'; os.makedirs(dst, exist_ok=True)
subprocess.run(['cp', out, f'{dst}/{name}.mp4'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '2.6', '-i', out, '-frames:v', '1', '-vf', 'scale=1280:-1', '-q:v', '4', f'{dst}/{name}.jpg'], check=True)
shown = [' '.join(t for _, t in parts).replace('Pagèsse', 'Pagès') for parts in text] + ['Fearless Teams. Un jeu de Jean-Christophe Pagès.']
ts = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'
vtt = ['WEBVTT', '']
for k, f in enumerate(final):
    a = starts[f['scene']] + f['offset']; vtt += [str(k + 1), f'{ts(a)} --> {ts(a + f["dur"] + .3)}', shown[k], '']
open(f'{dst}/{name}.vtt', 'w').write('\n'.join(vtt))
wjs = f'{REPO}/site/js/workshops.js'; s = open(wjs).read()
m = re.search(r"\n    id: '" + re.escape(name) + r"',\n(.*?)\n    illustration: '[^']+',\n", s, re.S)
assert m, f"atelier {name} introuvable dans workshops.js"
if f"video: {{ id: '{name}'" not in s:
    minutes = max(1, round(sum(durs) / 60))
    s = s[:m.end()] + f"    video: {{ id: '{name}', duration: '{minutes} min' }},\n" + s[m.end():]
    open(wjs, 'w').write(s)
print(f'publié : site/video/{name}.mp4 (+ .jpg, .vtt), déclaré dans workshops.js')

# Copie une vidéo dans le site avec son image d'aperçu et ses sous-titres WebVTT.
import json, subprocess, sys
src, slug, lines_file, durs, poster_t = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4]), sys.argv[5]
SHOWN = json.loads(open(sys.argv[6]).read())  # texte affiché par ligne
dst = '/home/claude/fearless-teams/site/video'
subprocess.run(['cp', src, f'{dst}/{slug}.mp4'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', poster_t, '-i', src, '-frames:v', '1', '-vf', 'scale=1280:-1', '-q:v', '4', f'{dst}/{slug}.jpg'], check=True)
starts = [sum(durs[:i]) for i in range(len(durs))]
L = json.load(open(lines_file))
def ts(t): return f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'
out = ['WEBVTT', '']
for k, l in enumerate(L):
    a = starts[l['scene']] + l['offset']; b = a + l['dur']
    out += [str(k + 1), f'{ts(a)} --> {ts(b + 0.3)}', SHOWN[k], '']
open(f'{dst}/{slug}.vtt', 'w').write('\n'.join(out))
print(open(f'{dst}/{slug}.vtt').read()[:400])

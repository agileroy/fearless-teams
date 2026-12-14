# Mixage générique : mix2.py lignes.json '[durées]' video_muette.mp4 sortie.mp4
import json, subprocess, sys
lines_file, durs, silent, outname = sys.argv[1], json.loads(sys.argv[2]), sys.argv[3], sys.argv[4]
starts=[sum(durs[:i]) for i in range(len(durs))]; total=sum(durs)
lines=json.load(open(lines_file)); inputs=[]; filt=[]
for k,l in enumerate(lines):
    t=starts[l['scene']]+l['offset']; inputs+=['-i',l['file']]
    filt.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={int(t*1000)}|{int(t*1000)}[v{k}]")
    print(k, round(t,2), round(t+l['dur'],2), '| scène se termine à', round(starts[l['scene']]+durs[l['scene']],2))
filt.append(''.join(f'[v{k}]' for k in range(len(lines)))+f"amix=inputs={len(lines)}:normalize=0,apad,atrim=0:{total}[out]")
subprocess.run(['ffmpeg','-y','-loglevel','error']+inputs+['-filter_complex',';'.join(filt),'-map','[out]','voice.wav'],check=True)
subprocess.run(['python3','music.py',str(total)],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voice.wav','-i','music.wav','-filter_complex',
 "[0:a]highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=150,volume=1.7,asplit=2[vo][sc];"
 "[1:a]volume=0.5[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];"
 "[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]",'-map','[a]','-c:a','aac','-b:a','192k','mix.m4a'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',silent,'-i','mix.m4a','-map','0:v','-map','1:a','-c:v','copy','-c:a','copy','-shortest','-movflags','+faststart',outname],check=True)

import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf, sys
SR=48000; DUR=float(sys.argv[1]); BPM=96; beat=60/BPM; bar=4*beat
n=int(SR*(DUR+0.5)); L=np.zeros(n); R=np.zeros(n)
rng=np.random.default_rng(7)
mid=lambda m:440*2**((m-69)/12)
# Fmaj7 - Am7 - Dm7 - Bbmaj7 (deux mesures chacun)
chords=[[53,57,60,64],[57,60,64,67],[50,57,60,65],[46,53,57,62]]
def add(buf,start,sig):
    i=int(start*SR); j=min(n,i+len(sig))
    if i<n: buf[i:j]+=sig[:j-i]
# nappe : dents de scie désaccordées filtrées, enveloppe lente
for k in range(int(DUR/(2*bar))+1):
    ch=chords[k%4]; t0=k*2*bar; d=2*bar+0.6; t=np.arange(int(d*SR))/SR
    env=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/0.8)
    for m in ch:
        for det,pan in [(-0.08,0.3),(0.08,0.7)]:
            f=mid(m+det/1)*1.0
            s=sg.sawtooth(2*np.pi*f*t)*env*0.035
            add(L,t0,s*(1-pan)); add(R,t0,s*pan)
b,a=sg.butter(2,1400/(SR/2)); L=sg.lfilter(b,a,L); R=sg.lfilter(b,a,R)
# basse ronde
for k in range(int(DUR/bar)+1):
    root=chords[(k//2)%4][0]-12
    for bt in [0,2.5]:
        t=np.arange(int(beat*1.4*SR))/SR; s=np.sin(2*np.pi*mid(root)*t)*np.exp(-t*3)*0.18
        add(L,k*bar+bt*beat,s); add(R,k*bar+bt*beat,s)
# arpège « pluck » en croches, à partir de la mesure 2
for k in range(2,int(DUR/bar)+1):
    ch=chords[(k//2)%4]; pat=[0,1,2,3,2,1,3,2]
    for e in range(8):
        m=ch[pat[e]]+12; t=np.arange(int(0.5*SR))/SR
        s=(np.sin(2*np.pi*mid(m)*t)+0.3*np.sin(4*np.pi*mid(m)*t))*np.exp(-t*9)*0.07
        pan=0.3+0.4*(e%2)
        add(L,k*bar+e*beat/2,s*(1-pan)); add(R,k*bar+e*beat/2,s*pan)
# percussions légères à partir de la mesure 4 : grosse caisse douce + shaker
for k in range(4,int(DUR/bar)+1):
    for bt in range(4):
        tb=k*bar+bt*beat
        if bt in (0,2):
            t=np.arange(int(0.35*SR))/SR; f=55+90*np.exp(-t*30)
            s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*0.28; add(L,tb,s); add(R,tb,s)
        t=np.arange(int(0.08*SR))/SR; nz=rng.standard_normal(len(t))
        bh,ah=sg.butter(2,6000/(SR/2),'high'); s=sg.lfilter(bh,ah,nz)*np.exp(-t*60)*0.05
        add(L,tb+beat/2,s*0.8); add(R,tb+beat/2,s)
x=np.stack([L,R],1)[:int(DUR*SR)]
t=np.arange(len(x))/SR
x*= (np.minimum(1,t/1.5)*np.minimum(1,(DUR-t)/2.5))[:,None]
x/=np.abs(x).max()/0.6
wf.write('music.wav',SR,(x*32767).astype(np.int16))
print('ok',len(x)/SR)

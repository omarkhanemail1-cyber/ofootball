"""Commentary, stereo crowd and ball contacts for the 120-second edit."""
import numpy as np
from scipy.io import wavfile
from scipy import signal
import json,sys,subprocess
from pathlib import Path
here=Path(__file__).parent
dst=Path(sys.argv[1])
sr,music=wavfile.read(dst/'music.wav')
assert sr==48000 and music.shape==(5760000,2)
mix=music.astype('f')/32768
rng=np.random.default_rng(325)
tau=np.pi*2
def put(s,x,p=0):
    j=round(s*sr)
    v=mix[j:j+len(x)]
    v+=x[:len(v),None]*np.sqrt([1-p,1+p])
def clock(t):return np.arange(round(sr*t))/sr
def noise(t,lo,hi):
    y=signal.sosfilt(signal.butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return y/y.std()
t=clock(120)
levels=[(0,0),(3,.2),(6,.9),(13,.52),(17,1),(22,.49),(35,.72),(43,1),(46.6,1.55),(50,.62),(55,1.05),(61,.6),(65,1.1),(66.25,.08),(67.12,.09),(67.65,2.28),(72,1.35),(74,.73),(78,.64),(79,1.85),(85,1.4),(87.4,0)]
levels=[(s+30 if s>=50 else s,v) for s,v in levels]+[(50,.62),(56.45,1.2),(60,.68),(68,.92),(74,1.15),(77,.72)]
levels.sort()
volume=np.interp(t,*zip(*levels))
for pan in [-.91,.91]:
    y=.019*noise(t,130,430)+.009*noise(t,510,940)+.005*noise(t,1350,5100)
    for i in range(10):
        pitch=np.interp(t,np.arange(721)/6,rng.normal(size=721))
        y+=.005*np.sin(tau/sr*np.cumsum(rng.uniform(204,521)+pitch*8))
    put(0,volume*y,pan)
t=clock(.59)
for s in [6.76,10,15.2,19.38,31,41.8,46.41,54,63,68,71.4,74,79.1,80.3,84]:
    if s>=50:s+=30
    a=.063 if s==19.38 else .016
    put(s,a*np.sin(tau*(1986*t+.72*np.sin(32*t)))*np.sin(np.pi*t/.59)**.6,.45)
for s in [20.38,21.51,22.77,25.51,27.28,28.64,31.26,33.7,36.24,37.82,39.8,40.22,44.25,46.42,50.5,51.5,52.39,53.42,54.6,56.8,57.9,58.7,60.21,61.1,62.32,66.41,67.44,75.47]:
    hit=np.sin(tau*(58*t+2.6*(1-np.exp(-40*t))))*np.exp(-19*t)+.32*noise(t,290,3700)*np.exp(-54*t)
    put(s+30 if s>=50 else s,hit*(.61 if s in (44.25,66.41,75.47) else .28))
for s in [35.13,40.12,46.44,55.11,67.42,70.02,84.57,85.72]:
    put(s+30 if s>=50 else s,.107*noise(t,340,4900)*np.exp(-t*6),.23)
for j in range(25):put(117.25+(j+1)*1.56/25,.069*noise(t[:2500],840,6700)*np.exp(-t[:2500]*96),-.12)
lines=json.loads((here/'calls90.json').read_text())
for s in [50.2,51.4,52.45,53.33,54,54.65,56.45,57.52,60.08,61.47,62.62,63.6,64.5,65.23,65.9,66.46,67.05,67.58,68.27,69.53,70.47,71.49,72.26,72.94,73.5,74.02,74.55,75.1,75.8,76.62]:
    put(s,hit*(.62 if s in (56.45,75.8,76.62) else .26))
duel=json.loads((here/'duel.json').read_text())
lines=lines[:15]+duel+[[s+30,line] for s,line in lines[15:]]
def stamp(s):return '00:%02d:%06.3f'%(s//60,s%60)
vtt=['WEBVTT','']
voices=[]
for i,(start,words) in enumerate(lines):
    source=here/'voice'/'studio'/f'{i if i<15 else i-10}.wav'
    if 15<=i<25:source=here/'voice'/'duel'/f'{i-15}.wav'
    r,x=wavfile.read(source)
    x=x.astype(float);x/=max(abs(x))
    active=np.where(abs(x)>.012)[0]
    x=x[max(0,active[0]-520):active[-1]+1950]
    target=(lines[i+1][0] if i+1<len(lines) else 120)-start-.15
    factor=np.clip(len(x)/(r*target),.91,1.45)
    raw=subprocess.check_output(['ffmpeg','-v','error','-f','f32le','-ar',str(r),'-i','-','-af',f'atempo={factor}','-ar',str(sr),'-f','f32le','-'],input=x.astype('<f4').tobytes())
    x=np.frombuffer(raw,dtype='<f4')
    x=signal.sosfilt(signal.butter(2,[92,10800],fs=sr,btype='bandpass',output='sos'),x)
    assert len(x)/sr<target+.14,(i,len(x)/sr,target)
    x=.425*np.tanh(2.58*x/np.max(abs(x)))
    end=start+len(x)/sr
    print(i,round(start,2),round(end,2),flush=True)
    vtt.extend([stamp(start)+' --> '+stamp(end),words,''])
    a=round(sr*start);b=a+len(x)
    ramp=min(a,round(sr*.08),len(mix)-b)
    mix[a-ramp:a]*=np.linspace(1,.55,ramp)[:,None]
    mix[a:b]*=.55
    mix[b:b+ramp]*=np.linspace(.55,1,ramp)[:,None]
    voices.append((start,x))
for start,x in voices:
    put(start,x)
    for d,p in [(.057,-.6),(.103,.7),(.191,-.3)]:put(start+d,x*.068,p)
mix[-6800:]*=np.linspace(1,0,6800)[:,None]
wavfile.write(dst/'mix.wav',sr,(np.tanh(mix*1.49)*30000).astype('int16'))
Path('assets/cinema/floodlights.vtt').write_text('\n'.join(vtt))

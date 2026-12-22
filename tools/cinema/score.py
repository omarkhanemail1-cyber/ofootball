"""Under the Floodlights. 48 bars of original instrumental music at 128 BPM."""
from functools import lru_cache
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
import sys
dst=Path(sys.argv[1])
sr=48000
B=60/128
tau=2*np.pi
rng=np.random.default_rng(8371)
mix=np.zeros((sr*90,2),dtype=np.float32)
def clock(d):return np.arange(round(d*sr))/sr
def put(s,x,pan=0):
    i=round(s*sr)
    block=mix[i:i+len(x)]
    block+=x[:len(block),None]*np.sqrt([1-pan,1+pan])
def air(t,lo,hi):
    z=signal.sosfilt(signal.butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return z/z.std()
@lru_cache(None)
def patch(n,kind):
    f=440*2**((n-69)/12)
    t=clock(3 if kind in ('wash','bell') else 1.6)
    ph=f*tau*t
    if kind=='low':
        y=np.sin(ph)+.37*np.sin(2*ph)+.21*np.sin(3*ph)+.11*np.sin(5*ph)
        return (np.tanh(y*1.21)*np.minimum(1,t/.012)).astype('f')
    if kind=='bell':
        y=np.sin(ph+2.1*np.exp(-8*t)*np.sin(2.005*ph))
        y+=.36*np.sin(ph*2.004)*np.exp(-3*t)+.13*np.sin(3.99*ph)*np.exp(-8*t)
        return (y*np.minimum(1,t/.004)*np.exp(-2.5*t)).astype('f')
    if kind=='string':
        y=sum(np.sin(j*ph+.025*j*np.sin(31*t))*np.exp(-j/10)/j**.85 for j in range(1,12))
        return (y*np.minimum(t/.022,1)*np.exp(-4.2*t)).astype('f')
    y=np.zeros_like(t)
    for det in [-.005,0,.004]:
        wave=ph*(1+det)+.13*np.sin(t*32+det*210)*np.minimum(1,t*4)
        y+=sum(np.sin(j*wave+j*.43)*np.exp(-j/(4 if kind=='wash' else 8))/j for j in range(1,13))
    return (y*.47*np.minimum(t/(.24 if kind=='wash' else .04),1)).astype('f')
def play(s,n,d,v,kind,p=0):
    y=patch(n,kind)[:round(d*sr)]
    rel=min(len(y)//2,int(sr*(.24 if kind in ('bell','wash') else .061)))
    a=y*v
    a[-rel:]*=np.linspace(1,0,rel)
    put(s,a,p)
    if kind in ('bell','lead'):
        put(s+.75*B,a*.21,-.64)
        put(s+1.5*B,a*.114,.67)
t=clock(.48)
kick=np.sin(tau*(49*t+1.83*(1-np.exp(-t*66))))*np.exp(-10*t)+.11*air(t,1500,6400)*np.exp(-125*t)
snare=(.6*np.sin(tau*191*t)*np.exp(-29*t)+.36*air(t,1300,9400)*np.exp(-17*t))
hat=air(t,6900,14300)
# D minor, B flat, F and C. The response resolves to the tonic in the last bar.
harmony={38:[53,57,62,64],34:[53,58,62,65],29:[53,57,60,65],36:[52,55,60,62],33:[52,57,61,64]}
motif=[
 [(0,69,1.4),(1.5,72,.48),(2,74,.91),(3,76,.45),(3.5,77,.46)],
 [(0,77,1.4),(1.5,76,.46),(2,74,1.42),(3.5,72,.45)],
 [(0,69,.94),(1,65,.46),(1.5,69,.45),(2,72,1.42),(3.5,69,.42)],
 [(0,67,.96),(1,69,.43),(1.5,67,.5),(2,64,1.43),(3.5,65,.46)]]
for bar in range(48):
    start=bar*4*B
    root=[38,34,29,36][bar%4]
    if bar in (15,31,34):root=33
    if bar in (35,47):root=38
    drop=bar in (0,1,5,6,7,24,25,35,46,47)
    full=bar in range(8,24) or bar in range(26,35) or bar in range(36,46)
    if bar==35:
        play(start,81,1.4,.16,'bell')
        continue
    for i,n in enumerate(harmony[root]):
        play(start,n,2.24,.064 if full else .05,'wash',(i-1.5)*.47)
    for j in range(8):
        s=start+B*j/2
        if not drop or j==0:
            if j in (0,4) or (full and j in (2,6)) or (bar%4==3 and j==7):
                put(s,kick*(.56 if full else .38))
            if j in (2,6) and not drop:
                put(s,snare*.36);put(s+.019,snare*.18,.5)
            if not drop:put(s,hat*np.exp(-t*(29 if j%2 else 63))*(.048 if j%2 else .022),(-1)**j*.45)
        if j%2==0 or full:
            play(s+.025,root+(12 if j in (3,7) else 0),B*(.48 if full else .84),.19 if full else .12,'low')
        if not drop:
            n=harmony[root][[0,1,2,1,0,3,2,1][j]]
            play(s,n,B*.49,.115,'string',-.54)
            play(s+B*.25,n+12,B*.29,.062,'string',.57)
        if bar in (4,7,15,23,31,34,39,43) and j>=4:
            for k in range(2 if j<7 else 4):
                put(s+k*B/(4 if j<7 else 8),snare*(.02+j*.014),j/5-1)
    notes=motif[bar%4]
    if bar in (15,31,34):notes=[(0,76,1.4),(1.5,73,.48),(2,69,1.93)]
    if bar==47:notes=[(0,74,3.8)]
    for beat,n,length in notes:
        s=start+beat*B
        play(s,n,length*B+.41,.143,'bell',.13)
        if full:
            play(s,n,length*B,.103,'lead',-.08)
            play(s,n-12,length*B,.073,'lead',.17)
        if bar in (18,19,22,23,38,39,42,43,44,45):
            play(s,n+12,length*B+.32,.068,'bell',-.42)
for beat in (8,16,24,32,36,40,44):
    start=beat*4*B
    t=clock(1.7)
    put(start-1.7,air(t,350,7500)*.049*(t/1.7)**2,.35)
    put(start,air(t,3200,14200)*.084*np.exp(-2.5*t),-.22)
for k in range(2):
    for lag,v in [(.033,.093),(.064,.063),(.119,.053),(.18,.032)]:
        i=round(sr*lag*(1+.12*k))
        mix[i:,k]+=mix[:-i,1-k]*v
mix[-sr:]*=np.linspace(1,0,sr)[:,None]
music=np.tanh(1.29*mix)*.91
wavfile.write(dst/'music.wav',sr,(music*32767).astype('int16'))

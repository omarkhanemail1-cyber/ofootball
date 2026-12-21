"""Stereo score, commentary and stadium Foley. Pass the frame folder as argument."""
import sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

rate = 48000
rng = np.random.default_rng(1921)
tau = np.pi*2
clock = lambda d: np.arange(round(rate*d))/rate
def noise(t, low, high):
    sos = signal.butter(3,[low, high],fs=rate,btype="bandpass",output="sos")
    x = signal.sosfilt(sos,rng.normal(size=len(t)))
    return x/x.std()

def put(start,x,pan=0):
    i = round(start*rate)
    view = mix[i:i+len(x)]
    view += x[:len(view),None]*np.sqrt([1-pan,1+pan])

def hit(s,level,kick=False):
    t = clock(.44 if kick else 1.6)
    x = np.sin(tau*((93 if kick else 44)*t+2.3*(1-np.exp(-t*48))))
    x *= np.exp(-t*(18 if kick else 3))
    x += noise(t,260,4200)*.34*np.exp(-t*46)
    put(s,x*level)
    put(s+.112,x*level*.14,.55)

def note(s,midi,d,level,pan=0,pluck=False):
    t = clock(d)
    f = 440*2**((midi-69)/12)
    ph = tau*f*t
    wave = np.sin(ph)+.49*np.sin(ph*1.996)+.32*np.sin(ph*3.006)+.16*np.sin(ph*5.014)
    env = np.minimum(1,t/(.008 if pluck else .19))*np.minimum(1,(d-t)/.14)
    if pluck: env *= np.exp(-4*t/d)
    put(s,level*env*wave,pan)

def whistle(s,d,level,pan):
    t = clock(d)
    p = tau*(1965*t+.63*np.sin(t*34)+.08*np.sin(t*94))
    x = (np.sin(p)+.6*np.sin(p*1.053))*np.sin(np.pi*t/d)**.38
    for i in range(5): put(s+i*.108,level*.48**i*x,pan*(-1)**i)

def crowd(ad):
    t = clock(40 if ad else 15)
    points = ([(0,0),(3.7,0),(5,.55),(9,.93),(11,.56),(16,.93),(18,.45),
               (23,.69),(26,1),(26.43,.17),(27.26,.17),(27.64,2.2),(30,1.6),
               (34,1.46),(36.99,.9),(37.2,0)] if ad else
              [(0,0),(2,.59),(4,.26),(7,.65),(10,.49),(11,1.15),(13,.6),(15,.82)])
    swell = np.interp(t,*zip(*points))
    for side in [-.87,.87]:
        y = .016*noise(t,125,410)+.011*noise(t,510,980)+.006*noise(t,1250,4600)
        for _ in range(24):
            f = rng.uniform(235,540)
            pitch = rng.normal(1,.057,int(t[-1]*6)+2)
            phase = tau/rate*np.cumsum(f*np.interp(t*6,np.arange(len(pitch)),pitch))
            y += .0038*(np.sin(phase)+.36*np.sin(2*phase))
        put(0,y*swell,side)
    for s in ([6,8,14,17,21,25,27.65,27.98,29,30,31.6,34,35] if ad else [2,6,10.6,12]):
        whistle(s,rng.uniform(.21,.67),.014,rng.uniform(-1,1))

def voice(i,s):
    sr,x = wavfile.read(Path(__file__).parent/'voice'/f'{i}.wav')
    x = signal.resample_poly(x.astype(float),rate,sr)
    x = signal.sosfilt(signal.butter(2,[105,9400],btype='bandpass',fs=rate,output='sos'),x)
    x /= np.max(np.abs(x))
    active = np.where(abs(x)>.025)[0]
    x = x[max(0,active[0]-900):active[-1]+2400]
    x = .41*np.tanh(2.35*x)
    if ad:
        # Make room for the call, with a soft attack and release.
        start=round(s*rate)
        end=start+len(x)
        ramp=round(.1*rate)
        mix[start-ramp:start] *= np.linspace(1,.63,ramp)[:,None]
        mix[start:end] *= .63
        mix[end:end+2*ramp] *= np.linspace(.63,1,2*ramp)[:,None]
    put(s,x)
    for delay in [.053,.091,.139,.213]:
        put(s+delay,x*.083,rng.uniform(-1,1))
    print(i,s,round(s+len(x)/rate,3))

for kind,duration in [('intro',15),('ad',40)]:
    ad = kind=='ad'
    mix = np.zeros((duration*rate,2))
    crowd(ad)
    if ad:
        for s in [.25,1.15,2,3,4,10,15.8,18,27.32,33,34.8,36.18,37.1,39.14]:
            hit(s,.53)
        for k,root in enumerate([38,34,41,36,38,34,36,33,38,34,36,33,38,41,34,36,38]):
            s = 4+k*2
            if 26<=s<28: continue
            for j,n in enumerate([0,7,12,15 if root in (38,33) else 16]):
                note(s,root+n,2.29,.058 if j==0 else .029,(j-1.5)*.36)
            for j in range(8):
                a = s+j*.25
                if k>1:
                    note(a,root+[12,19,24,31,24,19,31,19][j],.56,.061,(-1)**j*.48,True)
                if j%4==0 or (k>=7 and j%2==0):
                    hit(a,.19)
                t = clock(.18)
                put(a,(.078 if j in [2,6] else .032)*noise(t,850 if j%2==0 else 6300,12000)*np.exp(-24*t),.29)
        for s in [10.42,11.45,12.41,13.45,14.27,15.57,16.46,17.83,18.7,20.23,21.11,22.32,26.41]:
            hit(s,.68 if s==26.41 else .28,True)
        t = clock(.53)
        put(27.43,noise(t,410,7000)*np.exp(-t*10)*(.11+.08*np.cos(t*140)),.33)
        for s,d in [(0,2.1),(3,1),(9,1),(22,4.34),(26.43,.87),(35,2)]:
            t = clock(d)
            put(s,(noise(t,310,3100)*.039+.061*np.sin(tau*(75*t+98*t*t/d)))*(t/d)**2,-.27)
        for j,m in enumerate([62,69,76,74]):
            note(37.13+j*.32,m,1.8,.16,(-1)**j*.26,True)
        for i,s in [(0,12.12),(9,15.17),(1,18.97),(11,22.57),(10,26.47),(4,28.20),(6,30.21),(12,32.52)]:
            voice(i,s)
        # The defender skids, then the scorer slides on wet grass.
        for onset,length in [(14.98,.59),(29.94,1.14)]:
            t=clock(length)
            put(onset,.113*noise(t,380,3800)*np.sin(np.pi*(t/length)**.42)**1.8,-.22)
        for j in range(len('go to ofootball.pages.dev')):
            t=clock(.052)
            put(37.25+(j+1)*1.56/25,.085*noise(t,900,6200)*np.exp(-96*t),.12)

    else:
        for j,root in enumerate([40,36,43,38]):
            for k,n in enumerate([0,12,19,26]):
                note(j*3+k*.22,root+n,3.65,.058-k*.009,(k-1.5)*.48)
            hit(j*3,.29)
        for i in range(12):
            hit(3.17+i*.415,.11 if i<10 else .23,True)
        hit(8.61,.26,True)
        whistle(13.68,.66,.126,.09)
        # Original three-second ceremonial fanfare, over the two lineups.
        for j,(root,third,fifth) in enumerate([(50,54,57),(55,59,62),(57,61,64),(50,57,66)]):
            for k,pitch in enumerate([root-12,root,third,fifth]):
                note(1+j*.75,pitch,.75,.076,(k-1.5)*.32)
        voice(7,4.17)
        voice(8,10.67)
    mix = np.tanh(mix*1.47)*.934
    mix[-2400:] *= np.linspace(1,0,2400)[:,None]
    wavfile.write(Path(sys.argv[1])/(kind+'.wav'),rate,(mix*32767).astype('int16'))

# Independent second movement. Keep the original seed and mixes intact.
ad=False
mix=np.zeros((40*rate,2))
for side in (-.86,.86):
    t=clock(25)
    level=np.interp(t,[0,.35,6,12,15,17.3,18.5,18.75,22,25],[0,.8,.95,1,1.4,.28,.12,2.8,2,.84])
    put(15,(.021*noise(t,180,650)+.013*noise(t,670,3200))*level,side)
for bar,root in enumerate([38,34,36,33,38,41,36,34,33,38,41,45]):
    s=15+bar*2
    if bar==9: continue
    for j in range(8):
        at=s+j*.25
        if at>=32.5 and at<34: continue
        if j%4==0 or (bar>=5 and j%2==0): hit(at,.20)
        note(at,root+[12,19,24,27,31,24,19,24][j],.46,.047,(-1)**j*.48,True)
    for n in (0,7,12): note(s,root+n,1.86,.052,.1)
for at in [15,16.1,17.2,18.3,19.2,20,22,23.1,24,25,26.2,27.3,28.2,29,31.5,32.6]:
    hit(at,.61 if at in (20,29,32.6) else .29,True)
hit(33.7,.64)
for at in [34.1,34.7,35.8,37.2]: whistle(at,.49,.024,.46)
for i,at in [(1,20.42),(11,29.17),(4,33.79),(6,36.1)]: voice(i,at)
hit(39,.51)
mix=np.tanh(mix*1.47)*.934
mix[-24000:]*=np.linspace(1,0,24000)[:,None]
path=Path(sys.argv[1])/'intro.wav'
mix[:15*rate]=wavfile.read(path)[1]/32767
wavfile.write(path,rate,(mix*32767).astype('int16'))

"""From repository root run python tools/cinema/matchday_music.py with numpy and ffmpeg."""
import numpy as np
import subprocess

rate = 44100
# Title, tempo, tonic, chord roots, lead (scale degrees), sixteenth-note kicks
songs = [
 ('Turnstiles',116,38,[0,5,3,4],[2,4,7,6,4,2,1,4],[0,4,8,12]),
 ('Blue Hour',92,33,[5,2,0,4],[7,9,6,4,5,2,1,0],[0,3,7,10]),
 ('Counterattack',142,40,[0,6,5,2],[0,0,4,3,2,6,5,4],[0,6,10,13]),
 ('Sun Terrace',104,36,[2,3,6,0],[4,6,8,7,6,2,3,4],[0,3,8,11]),
 ('Final Whistle',126,35,[3,4,0,5],[7,4,5,7,9,8,7,4],[0,4,8,12,15])]
for i,(title,bpm,key,roots,hook,kicks) in enumerate(songs):
    rng=np.random.default_rng(50+i)
    beat=60/bpm
    out=np.zeros((round(beat*rate*128),2))
    def put(pos,wave,pan=0):
        start=round(pos*beat*rate)
        dest=out[start:start+len(wave)]
        dest+=wave[:len(dest),None]*np.array([1-pan,1+pan])
    def note(pos,d,beats,amp,kind,pan=0):
        t=np.arange(int(rate*beat*beats))/rate
        f=440*2**((key+12*(d//7)+[0,2,3,5,7,8,10][d%7]-69)/12)
        p=2*np.pi*f*t
        env=np.minimum(1,(t[-1]-t)*20)*(1-np.exp(-t*(9 if kind=='pad' else 240)))
        if kind=='pad':
            w=np.sin(p)+.45*np.sin(1.004*p)+.15*np.sin(2*p)
        elif kind=='bass':
            w=(np.sin(p)+.32*np.sin(2*p)+.18*np.sin(3*p))*np.exp(-t*2)
        else:
            w=np.sin(p+(i+1)*.32*np.sin(p*(2 if i%2 else 1))*np.exp(-8*t))*np.exp(-t*(3+i))
        put(pos,amp*env*w,pan)
    t=np.arange(int(rate*.42))/rate
    kick=np.sin(2*np.pi*(49*t+2.7*(1-np.exp(-44*t))))*np.exp(-12*t)
    noise=rng.normal(size=len(t))
    clap=(np.diff(noise,prepend=0)*.2+.24*np.sin(1130*t))*np.exp(-21*t)
    hat=np.diff(noise,prepend=0)*np.exp(-74*t)
    for bar in range(32):
        b=4*bar
        r=roots[bar%4]
        for j in range(4):
            note(b,r+7+j*2,4,.056,'pad',(-1)**j*.45)
        if bar not in range(16,20) and bar<31:
            for step in kicks:
                put(b+step/4,.63*kick)
                note(b+step/4+.13,r,.57,.31,'bass')
            for x in [1,3] if i!=2 else [2]:
                put(b+x,.52*clap)
            for x in range(8):
                put(b+x/2,.045*hat*(1+x%2),.25*(-1)**x)
        if bar>=4 and bar<30:
            for j,x in enumerate([[0,.75,1.5,3],[0,1.5,2.25,2.75],[0,.5,.75,2.5],[.5,1,2.5,3.25],[0,1,1.75,2.5]][i]):
                d=hook[(4*bar+j)%8]+14+(2 if bar%8==7 else 0)
                note(b+x,d,.86,.18,'lead')
                note(b+x+.75,d,.65,.052,'lead',.65)
        if 8<=bar<16 or 20<=bar<28:
            for j in range(8):
                note(b+j/2+.25,r+7+[0,4,2,6][j%4],.44,.09,'lead',(-1)**j*.52)
    out[-rate*2:]*=np.linspace(1,0,rate*2)[:,None]
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                    '-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar',str(rate),'-c:a','aac','-b:a','144k',
                    '-metadata','title='+title,'-movflags','+faststart',f'assets/cinema/song{i+1}.mp4'],
                   input=np.tanh(out).astype('<f4').tobytes(),check=True)

"""Render original matchday instrumentals from the repository root. Requires NumPy and FFmpeg."""
import subprocess
import numpy as np

# Title, BPM, tonic, mode, progression, melody, sixteenth-note attacks and kicks
scores = [
 ('First Touch',124,38,'major','0435','247942147654','0358AD','048C'),
 ('City Lights',120,35,'dorian','0336','024672467942','02579E','038A'),
 ('Outside the Boot',111,40,'minor','0563','420246754210','0368BE','036A'),
 ('Palm Lines',100,36,'major','3514','467924652420','1368AD','038B'),
 ('After Rain',88,38,'dorian','0313','975420246754','03579C','06A'),
 ('Away Days',98,33,'minor','0526','024757642014','0258BC','037A'),
 ('One Two',112,37,'major','5043','754242467974','03679D','038E'),
 ('North Stand',122,35,'minor','3506','024727654240','0248AC','048C'),
 ('Breakaway',134,40,'dorian','0634','047679427642','03589E','046AC'),
 ('Victory Lap',130,38,'major','3045','247974679754','0258AD','048C')]
modes={'major':[0,2,4,5,7,9,11],'minor':[0,2,3,5,7,8,10],'dorian':[0,2,3,5,7,9,10]}
sr=44100
def render(i,score):
    title,bpm,key,mode,chords,melody,attacks,kicks=score
    rng=np.random.default_rng(i)
    beat=60/bpm
    mix=np.zeros((round(160*beat*sr),2),np.float32)
    def put(pos,w,pan=0):
        start=round(pos*beat*sr)
        dest=mix[start:start+len(w)]
        dest+=w[:len(dest),None]*np.array([1-pan,1+pan])
    def play(pos,d,length,vol,voice,pan=0):
        t=np.arange(int(sr*length*beat))/sr
        hz=440*2**((key+12*(d//7)+modes[mode][d%7]-69)/12)
        p=2*np.pi*t*hz
        sin=np.sin
        if voice=='bed':
            w=(sin(p)+sin(p*1.004)+.3*sin(2*p))*(1-np.exp(-8*t))*.5
            w*=.84-.16*np.cos(2*np.pi*t/beat)
        elif voice=='bass':
            w=(sin(p)+.32*sin(2*p)+.14*sin(3*p))*np.exp(-1.6*t)
        elif voice=='keys':
            w=sin(p+.85*np.exp(-7*t)*sin(2*p))*np.exp(-4*t)
        elif i%5==0: # brass
            w=sum(sin(p*n)/n for n in range(1,6))*(1-np.exp(-60*t))*np.exp(-2*t)
        elif i%5==1: # glass
            w=sin(p+1.5*sin(3*p)*np.exp(-12*t))*np.exp(-3*t)
        elif i%5==2: # muted strings
            w=(sin(p)+.55*sin(2.001*p)+.3*sin(3*p))*np.exp(-6*t)
        elif i%5==3: # mallet
            w=(sin(p)+.45*sin(4.01*p)*np.exp(-19*t))*np.exp(-4*t)
        else: # reed
            w=sin(p+.22*sin(2*p)+.08*sin(33*t))*(1-np.exp(-20*t))*np.exp(-1.5*t)
        w*=vol*np.minimum(1,t*170)*np.minimum(1,(t[-1]-t)*25)
        put(pos,w,pan)
        if voice=='lead':
            put(pos+.75,w*.22,.55)
            put(pos+1.5,w*.1,-.55)
    t=np.arange(sr//2)/sr
    noise=rng.normal(0,1,len(t))
    kick=np.sin(2*np.pi*((46+i)*t+2.1*(1-np.exp(-62*t))))*np.exp(-11*t)
    snare=(np.sin(1200*t)*.32+noise*.26)*np.exp(-18*t)
    hat=np.diff(noise,prepend=0)
    for bar in range(40):
        b=bar*4
        root=int(chords[(bar+(2 if 16<=bar<24 else 0))%4]) if bar<39 else 0
        chorus=8<=bar<16 or 28<=bar<36
        sparse=bar<4 or 16<=bar<20 or bar>=38
        for n in range(4):
            play(b,root+7+2*n,4,.072,'bed',(-1)**n*.42)
        for j in range(4):
            play(b+j+.5,root+7+[2,4,6,4][(j+i)%4],.48,.096,'keys',(-1)**j*.38)
        if not sparse:
            for step in kicks:
                pos=b+int(step,16)/4
                put(pos,kick*.65)
                play(pos+.09,root,.65,.29,'bass')
            for step in (1,3) if bpm>100 else (2,):
                put(b+step,snare*.69)
                put(b+step+.035,snare*.2,-.42)
            for j in range(8):
                swing=.045 if i in (2,3,5,6) and j%2 else 0
                put(b+j/2+swing,hat*np.exp(-t*(39 if j==7 else 85))*(.03+.02*(j%2)),(-1)**j*.34)
            if bar%8==7:
                for j in range(4):
                    put(b+3+j/4,snare*(.17+j*.08),j*.24-.4)
        if bar in (4,8,20,28,36):
            put(b,hat*.047*np.exp(-6*t))
        if bar<38:
            for j,step in enumerate(attacks):
                if sparse and j%2: continue
                d=int(melody[(j+6*(bar%2))%12])
                if 16<=bar<24: d=9-d
                if bar%4==3 and j>=3: d=[4,2,0][j-3]
                pos=b+int(step,16)/4
                play(pos,14+d,.76,.17,'lead')
                if chorus and j%2==0:
                    play(pos,12+d,.6,.085,'keys',-.28)
                if chorus:
                    play(pos+.25,root+14+[0,2,4][j%3],.24,.064,'keys',.45)
        else:
            play(b,14+root,2,.16,'lead')
    mix[-2*sr:]*=np.linspace(1,0,2*sr)[:,None]
    print(title,flush=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-',
        '-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar',str(sr),'-c:a','aac','-b:a','144k',
        '-metadata','title='+title,'-movflags','+faststart',f'assets/cinema/song{i+6}.mp4'],
        input=np.tanh(mix).tobytes(),check=True)

if __name__=='__main__':
    for i,score in enumerate(scores):
        render(i,score)

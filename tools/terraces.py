"""Render the original second home track. Requires ffmpeg."""
import math, subprocess, array
rate=24000
beat=.48
samples=array.array('f',[0]) * int(rate*beat*64)
def play(at,key,length,gain):
    start=round(at*beat*rate)
    duration=int(length*beat*rate)
    freq=440*2**((key-69)/12)
    for i in range(min(duration,len(samples)-start)):
        phase=math.tau*i*freq/rate
        envelope=min(i/220,1)*(1-i/duration)**2
        samples[start+i]+=gain*envelope*(math.sin(phase)+.19*math.sin(2*phase))
for bar in range(16):
    root,third=[(50,3),(46,4),(53,4),(48,4)][bar%4]
    for offset in (0,1.5,2.5):
        play(bar*4+offset,root-12,1.48,.31)
    for offset,step in enumerate((0,7,12,third+12,7,12,19,12)):
        play(bar*4+offset/2,root+step,1.5,.115)
    if bar>=4:
        for offset,step in [(0,12),(1.5,19),(2,third+12),(3,24 if bar%2 else 19)]:
            play(bar*4+offset,root+step,1.4,.12)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-','-b:a','96k','assets/matchday/terraces.mp3'],input=samples.tobytes(),check=True)

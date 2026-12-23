"""Check every video timestamp, both stream durations and the caption time ranges."""
import json
import re
import subprocess
from pathlib import Path
from fractions import Fraction

for kind, seconds in [('intro', 40), ('ad', 40), ('floodlights', 120)]:
    movie = Path('assets/cinema') / (kind+'.mp4')
    data = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-show_packets',
        '-show_entries', 'stream=codec_name,duration,time_base,start_time,width,height,sample_rate:packet=stream_index,pts',
        '-of', 'json', movie]))
    picture, sound = data['streams']
    assert (picture['width'],picture['height']) == ((1920,1080) if seconds==120 else (1280,720))
    assert (picture['codec_name'],sound['codec_name']) == ('h264','aac')
    for stream in [picture, sound]:
        assert float(stream['start_time']) == 0 and float(stream['duration']) == seconds
    pts = sorted(p['pts'] for p in data['packets'] if p['stream_index']==0)
    assert len(pts) == seconds*24
    base = Fraction(picture['time_base'])
    assert all(t*base == Fraction(i,24) for i,t in enumerate(pts))
    if seconds==120:
        cues = re.findall(r'00:(\d+):([\d.]+) --> 00:(\d+):([\d.]+)',movie.with_suffix('.vtt').read_text())
        assert len(cues)==40
        cues=[(int(a)*60+float(b),int(c)*60+float(d)) for a,b,c,d in cues]
    else:
        cues = re.findall(r'00:([\d.]+) --> 00:([\d.]+)',movie.with_suffix('.vtt').read_text())
    prev = 0
    assert cues
    for start,end in cues:
        assert prev<=float(start)<float(end)<=seconds
        prev = float(end)
    print(kind,seconds,'seconds,',len(pts),'frames,',len(cues),'cues')

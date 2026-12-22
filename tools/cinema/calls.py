"""Build a compact same-origin audio bank for match calls from the original takes."""
import base64,json,subprocess
from pathlib import Path
bank=[]
# Entries 9–15 are the stadium, kickoff, late game, pass and replay lines.
for i in [*range(9), *[f'studio/{n}' for n in (1,5,15,16,18,19,24)]]:
    data=subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'tools/cinema/voice/{i}.wav','-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.025,volume=1.45','-b:a','64k','-f','mp3','-'])
    bank.append(base64.b64encode(data).decode())
Path('assets/matchday/calls.json').write_text(json.dumps(bank))

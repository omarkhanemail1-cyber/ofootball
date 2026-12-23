"""Render the extended cut at 24 fps, resuming individual shots on demand."""
import base64,sys,time,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1]);folder.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 page=b.new_page()
 page.on('pageerror',lambda e:print(e.stack,flush=True))
 page.goto('http://localhost:8081/tools/cinema/stage.html?w=1920')
 page.wait_for_function("!!window.take",timeout=12000)
 start=time.monotonic()
 for i in range(int(sys.argv[2]),int(sys.argv[3])):
  target=folder/f'{i:04}.jpg'
  if target.exists():continue
  t=i/24
  if t>=80:t-=30
  if i<96:kind,at='opener',t
  elif 1200<=i<1920:kind,at='duel',t-50
  elif 20<=t<50:kind,at='skills',t-20
  elif 10<=t<20:kind,at='intro',t-10
  elif 79<=t<84:kind,at='cup',t-79
  elif 74<=t<79:kind,at='replay',25.75+(t-74)*.45
  else:kind,at='ad',t if t<10 else t-40 if t<74 else t-50
  # Compress the end of each dash while keeping the tackle and pass on cue.
  for a,b in [(50,54.7),(54.7,58)]:
   if kind=='ad' and a<=t<b:
    q=(t-a)/(b-a)
    at-=.45*(b-a)*q*(1-q)
  data=page.evaluate('([kind,t])=>window.take(kind,t)',[kind,at])
  target.write_bytes(base64.b64decode(data))
  if i%48==0:print(i,round(time.monotonic()-start,1),flush=True)
 print('done',time.monotonic()-start,flush=True)

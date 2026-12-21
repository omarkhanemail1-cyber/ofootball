import base64,sys,time,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1]);folder.mkdir(exist_ok=True,parents=True)
mode=sys.argv[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 page=b.new_page()
 page.on('pageerror',lambda e:print(e.stack,flush=True))
 page.goto('http://localhost:8081/tools/cinema/stage.html?w='+sys.argv[3])
 page.wait_for_function("!!window.take",timeout=12000)
 start=time.monotonic()
 for kind in (['cup'] if mode=='cup' else ['intro','ad']):
  if mode=='extension' and kind!='intro':continue
  if mode not in [kind,'all','preview','extension'] and not (mode in ('brand','goal') and kind=='ad'):continue
  if mode=='preview':times=[1,4,7.4,8.2,9.5,10.4,14,18,21,24,27,29,31,32,32.9,33.6,34,35,37,39] if kind=='intro' else [2,6,10.5,12.5,14.5,15.42,16.3,17.2,19,21,23,25,26.41,27,27.5,29,30.55,31,32.85,33.86,34.2,35.8,38.6,39.5]
  else:times=[n/24 for n in range(24*(5 if kind=='cup' else 40))]
  for i,t in enumerate(times):
   if mode=='extension' and i<360:continue
   if mode=='brand' and 4<=t<37:continue
   if mode=='goal' and not 26<=t<28.72:continue
   target=folder/f'{kind}{i:04}.jpg'
   if target.exists() and target.stat().st_size and mode not in ('brand','goal'):continue
   data=page.evaluate('([kind,t])=>window.take(kind,t)',[kind,t])
   target.write_bytes(base64.b64decode(data))
   if i%24==0:print(kind,i,round(time.monotonic()-start,1),flush=True)
 print('done',time.monotonic()-start,flush=True)

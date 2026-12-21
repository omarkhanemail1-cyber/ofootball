"""First run, profile, walkout and match launch. Pass a deployed root URL optionally."""
import sys,shutil
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 errors=[]
 for w,h in [(1280,720),(390,844),(844,390)]:
  p=b.new_page(viewport={'width':w,'height':h},is_mobile=w!=1280,has_touch=w!=1280,ignore_https_errors=True)
  p.set_default_timeout(20000)
  r=p.evaluate
  p.on('pageerror',lambda e:errors.append(e.stack))
  requests=[]
  p.on('request',lambda req:requests.append(req.url))
  p.goto(url+'?film=ad')
  p.wait_for_selector('#localPlay')
  assert not r("!!document.querySelector('#ofCinema video,#ofRotateGate,#filmBar')")
  assert r("getComputedStyle(home).visibility==='hidden'")
  p.screenshot(path=f'/tmp/account{w}.jpg',type='jpeg')
  p.click('#localPlay')
  p.fill('#nickname','Star_10')
  p.click('#profileForm button')
  assert p.inner_text('#hello')=='Hi, Star_10!'
  if w==844:p.route('**/intro.mp4*',lambda route:route.abort())
  p.click('#enterStadium')
  if w!=844:
   p.wait_for_function("document.querySelector('#ofCinema video')?.currentTime>.12")
   assert r("document.querySelector('video').duration===40")
   p.click('#ofCinema .toggle')
   p.click('#ofCinema .sound')
   p.click('#ofCinema .cc')
   p.click('#ofCinema .replay')
   if w==1280:r("document.querySelector('video').playbackRate=5")
   else:p.click('#ofCinema .exit')
  p.wait_for_function("!ofCinema.open")
  assert not any('ad.mp4' in link for link in requests)
  assert p.is_visible('#ofWelcome')
  r("ofNext.click();ofAge.selectedIndex=18;ofNext.click();ofSkip.click()")
  p.screenshot(path=f'/tmp/home{w}.jpg',type='jpeg')
  assert r("document.documentElement.scrollWidth<=innerWidth+1")
  p.click('#centrePlay')
  assert p.is_visible('#centrePanel canvas')
  p.click('#centrePanel .centreTop button')
  p.reload()
  p.click('#localPlay')
  p.click('#enterStadium')
  assert r('!ofCinema.open && ofWelcome.hidden')
  if w==1280:
   p.goto(url+'?film=intro')
   assert r('ofCinema.open')
  print('Launch passed',w,flush=True)
  p.close()
 assert not errors,errors
 b.close()

"""Use a disposable context and an original test squad. Pass a PNG path to capture the frame."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':900,'height':540})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    source=Path('src/stadium3d.js').read_text().replace('function frame(now){','''window.capture26=()=>{
     const raf=window.requestAnimationFrame;
     try{
      window.requestAnimationFrame=()=>0;
      const t=performance.now();
      kickoffSide=null;frame(t+4000);
      goalCelebration={at:t+4000,side:'home',i:9,own:false,style:1};
      frame(t+5000);
      const q=models[9].group.position.clone();q.y+=1;
      const p=q.project(camera);
      return [p.x,p.y,p.z,models[9].arms[0].rotation.z,renderer.domElement.toDataURL()];
     }finally{window.requestAnimationFrame=raf}
    };
    function frame(now){''')
    page.route('**/stadium3d.js*',lambda r:r.fulfill(body=source,content_type='text/javascript'))
    page.goto('http://localhost:8081')
    page.wait_for_function('window.capture26!==undefined')
    x,y,z,arm,url=page.evaluate("""()=>{
     ofWelcome.style.display='none';show('home');
     universe.querySelector('input').value='North Harbor';universe.querySelector('button').click();
     homeClub='North Harbor';awayClub='Celtic';setupKits();startMatch();
     window.ofGoalMove='Arms wide';
     return capture26();
    }""")
    if len(sys.argv)>1:
        import base64
        Path(sys.argv[1]).write_bytes(base64.b64decode(url.split(',')[1]))
    print(x,y,z,arm)
    assert abs(x)<.6 and abs(y)<.7 and abs(z)<1 and abs(arm)>1 and not errors,errors

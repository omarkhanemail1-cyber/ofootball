"""Mobile viewport with an already-fullscreen app or denied Fullscreen API."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for width,height in [(844,390),(1024,768)]:
        p=browser.new_page(has_touch=True,is_mobile=True,ignore_https_errors=True,viewport={'width':width,'height':height})
        p.set_default_timeout(12000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081/')
        r=p.evaluate
        p.click('#localPlay')
        p.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
        r("""arrival.remove();document.body.classList.remove('arriving');ofSkip.click();startMatch()""")
        if width==844:
            r("if(!document.fullscreenElement)document.documentElement.requestFullscreen()")
            p.wait_for_function("document.fullscreenElement===document.documentElement")
        else:
            r("""async()=>{if(document.fullscreenElement)await document.exitFullscreen();
            match.requestFullscreen=()=>Promise.reject(new Error('denied'))}""")
        r('ofFullscreen.click()')
        p.wait_for_function("match.classList.contains('ofPseudoFullscreen')")
        for w,h in [(width,height),(height,width),(width,height)]:
            p.set_viewport_size({'width':w,'height':h})
            p.wait_for_timeout(240)
            box=p.locator('#field').bounding_box()
            print(w,h,box,flush=True)
            assert all(abs(box[k]-val)<3 for k,val in [('x',0),('y',0),('width',w),('height',h)])
            assert p.is_visible('#matchExitFull')
        p.tap('#matchExitFull')
        assert r("!match.classList.contains('ofPseudoFullscreen')")
        if width==844:assert r("document.fullscreenElement===document.documentElement")
        assert not errors,errors
        p.close()
    browser.close()

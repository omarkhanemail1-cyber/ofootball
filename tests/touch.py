"""Touch emulation, not physical hardware acceptance. Serve on 8081."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for width,height in [(390,844),(740,360)]:
        page=browser.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True)
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://localhost:8081')
        page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
        page.evaluate("ofWelcome.style.display='none';show('home')")
        page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
        if width<height:
            assert page.locator("#ofRotateGate").count()==0
            page.set_viewport_size({"width":height,"height":width})
            page.locator("#centrePlay").wait_for(state="visible")
        page.locator('[data-category="3"]').tap()
        page.locator('#universe > summary').tap()
        page.locator('#universe input[value="Barcelona"]').tap()
        page.locator('#universe input[value="Real Madrid"]').tap()
        page.get_by_role('button',name='Create league',exact=True).tap()
        page.get_by_role('button',name='Play next fixture',exact=True).tap()
        page.wait_for_function('kickoffSide==="home" && performance.now()>=kickoffAt')
        page.locator('#ofTouchOverlay').get_by_role('button',name='Pass',exact=True).tap()
        page.wait_for_function('!kickoffSide && !flight && activePlayer!==9')
        # Hold the stick and sprint with separate fingers, then interrupt play.
        page.locator("#ofStick").tap(trial=True)
        page.locator("#ofTouchActions button:last-child").tap(trial=True)
        cdp=page.context.new_cdp_session(page)
        def contact(selector,index,offset=0):
            rect=page.locator(selector).bounding_box()
            return {'id':index,'x':rect['x']+rect['width']/2+offset,'y':rect['y']+rect['height']/2}
        stick=contact('#ofStick',1,22)
        sprint=contact('#ofTouchActions button:last-child',2)
        for fingers in [[stick],[stick,sprint]]:
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':fingers})
        page.wait_for_function('heldMovement.size>0 && heldSprint')
        page.evaluate("window.dispatchEvent(new Event('orientationchange'))")
        assert page.evaluate('!heldMovement.size && !heldSprint && !chargeStart')
        cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]})
        assert not errors,errors
        print(width,height,'passed',flush=True)
        page.close()
    browser.close()

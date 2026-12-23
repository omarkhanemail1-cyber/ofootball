"""Validate tutorial expiry, tournament awards, keyboard hints and sharing."""
from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    page.set_default_timeout(15000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://localhost:8081')
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    run=page.evaluate
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    assert run("!ofWelcome.hidden && ofTitle.textContent==='O-FOOTBALL'")
    run("ofNext.click()")
    assert run("ofTitle.textContent==='PLAYER SETUP'")
    run("""ofWelcome.style.display='none';show('home');
        window.pressLabel=t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t).click();
        pressLabel('Create tournament')""")
    for n in range(4):
        run("pressLabel('Play next round')" if n<2 else "startMatch()")
        assert run("document.getElementById('match').classList.contains('active')")
        assert run("field.querySelector('output').hidden") == (n==3)
        page.wait_for_function("ofMajorKeys.textContent.includes('Pass')")
        if not n:
            run("ofMatchTools.open=true")
            page.locator('#ofFullscreen').click()
            page.wait_for_function("!!document.fullscreenElement")
            page.locator('#matchExitFull').click()
            page.wait_for_function("!document.fullscreenElement")
        run("kickoffSide=null;score=[2,0];seconds=matchDuration-1;tick()")
        page.wait_for_timeout(100)
        run("show('home')")
    assert run("JSON.parse(localStorage.ofCareer21).titles===1")
    assert run("""() => {
      const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Prepare latest score'));
      const t=b.parentElement.querySelector('textarea');
      if(!t.readOnly||t.value)return false;
      b.click();return t.value.includes('2–0');
    }""")
    assert not errors,errors
    browser.close()

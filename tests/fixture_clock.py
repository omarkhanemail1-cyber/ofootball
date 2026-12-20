"""Play a complete three-minute classic fixture with the normal clock and inputs."""
from shutil import which
from playwright.sync_api import sync_playwright
import time

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto("http://localhost:8081/")
    r=page.evaluate
    page.click('#localPlay')
    page.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    r("""arrival.remove();document.body.classList.remove('arriving');ofSkip.click();
    setMatchDuration(180);startMatch();window.results=[];
    window.addEventListener('of-result',e=>results.push(e.detail))""")
    deadline=time.monotonic()+310
    last=-1
    while time.monotonic()<deadline:
        t,phase,owns,side,scores=r("[seconds,!!halfTimePanel||paused,possession==='home',kickoffSide,score]")
        if t//15!=last:
            last=t//15
            print(t,side,scores,flush=True)
        if t>=180:break
        if not phase:
            if side=='home':page.keyboard.press('j')
            elif not side and owns:
                page.keyboard.press('k' if t%6==0 else 'j',delay=120)
            elif not side:page.keyboard.press('Space',delay=100)
        page.wait_for_timeout(650)
    assert r("seconds===180&&ofHalfPlayed&&results.length===1&&day16Records.played===1"),r('[seconds,ofHalfPlayed,results,paused,restartMode]')
    assert not errors,errors
    browser.close()

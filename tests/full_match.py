"""Run a three-minute classic match without modifying the score or clock."""
import time
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width':844,'height':390})
    errors=[]
    page.on('pageerror',lambda e: errors.append(e.stack))
    page.goto('http://localhost:8081')
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    page.evaluate("arrival.remove();document.body.classList.remove('arriving');ofWelcome.style.display='none';matchDuration=180;startMatch()")
    deadline=time.monotonic()+360
    half=False
    while time.monotonic()<deadline:
        state=page.evaluate('[seconds,!!halfTimePanel,paused,kickoffSide,possession,restartMode,!!flight,score]')
        seconds,interval,paused,kickoff,side,restart,flight,score=state
        assert not errors,errors
        half |= interval
        if seconds>=180:
            break
        if not paused and not flight:
            if kickoff=='home' or (side=='home' and restart):
                page.keyboard.press('j',delay=150)
            elif not kickoff and not restart:
                if side=='home':
                    page.keyboard.press('k' if page.evaluate('ballPos.x>65') else 'j',delay=220)
                elif side=='away':
                    page.keyboard.press('Space')
        page.wait_for_timeout(400)
    print(state, 'halftime observed',half)
    assert half and seconds==180 and paused
    assert page.evaluate('day16Records.played===1 && ofChallenges.textContent.includes("1/1")')
    browser.close()

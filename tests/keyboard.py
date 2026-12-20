"""Run from the repository root with Playwright and installed Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from platform import system
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(**({'channel':'chrome'} if system()=='Windows' else {'executable_path':which('chromium')}))
    page=browser.new_page()
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto('http://127.0.0.1:'+str(server.server_port))
    page.get_by_text("Switch 3D / classic",exact=True).first.evaluate("b=>b.click()")
    page.evaluate("ofWelcome.style.display='none';startMatch()")
    page.keyboard.press('j')
    assert page.evaluate("kickoffSide==='home'")
    page.wait_for_function('performance.now()>=kickoffAt')
    page.keyboard.press('j')
    page.wait_for_function('!kickoffSide && !flight && activePlayer!==9')
    for key in ['Shift','w','ArrowRight']:
        page.keyboard.down(key)
    page.wait_for_function('heldSprint && heldMovement.size===2')
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.wait_for_function('!heldSprint && !heldMovement.size')
    for key in ['Shift','w','ArrowRight']:
        page.keyboard.up(key)
    page.evaluate('fullButton.click()')
    page.wait_for_function('!!document.fullscreenElement')
    page.keyboard.press('Tab')
    page.wait_for_function('!document.fullscreenElement')
    page.evaluate("resetMatch();kickoffSide=null;place(activePlayer,72,50);moveBall(72,50)")
    page.keyboard.press('k',delay=200)
    page.wait_for_function('stats.shots>0')
    assert not errors,errors
    print(system(),browser.version,'keyboard checks passed')
    browser.close()
    server.shutdown()

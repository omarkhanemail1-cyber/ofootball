"""Browser controls against local responses. accounts.test.mjs tests HTTP delivery."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    page.set_default_timeout(8000)
    sent=[]
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/api/session',lambda route:route.fulfill(json={'signedIn':'google','providers':['google']}))
    def send(route):
        sent.append(route.request.post_data)
        route.fulfill(json={'sent':True})
    page.route('**/api/preset',send)
    page.route('**/api/inbox',lambda route:route.fulfill(json={'text':'Well played!'}) if not sent else route.fulfill(status=403))
    page.goto('http://127.0.0.1:'+str(server.server_port))
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    page.evaluate("""ofWelcome.style.display='none';show('home')""")
    page.get_by_role('button',name='Safe chat',exact=True).click()
    assert page.locator('#centrePanel input,#centrePanel textarea,#centrePanel [contenteditable]').count()==0
    for phrase in ('Good game!','Nice pass!','Well played!'):
        page.locator('#centrePanel').get_by_text(phrase,exact=True).click()
        assert 'Practice teammate' in page.locator('#centrePanel [role=log]').inner_text()
    assert not sent
    page.evaluate("""centrePanel.close();
       document.querySelector('[data-category="1"]').click();
       for(const title of ['Sign in and privacy','Football phrases'])
         [...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent===title).open=true""")
    page.locator('output').filter(has_text='Well played!').wait_for()
    page.get_by_role('button',name='Nice pass!',exact=True).click()
    assert sent==['nice-pass']
    page.get_by_text('No permitted match. Reopen to check again.',exact=True).wait_for()
    assert page.get_by_role('button',name='Nice pass!',exact=True).is_disabled()
    assert not errors,errors
    browser.close()
    server.shutdown()

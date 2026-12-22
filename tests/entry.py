"""Run with the repository served on port 8081. No real provider requests."""
from shutil import which
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    receipts=set()
    def launch(user, google=True):
        page=browser.new_page()
        page.set_default_timeout(12000)
        def service(route):
            req=route.request
            path=urlparse(req.url).path
            if path.endswith('/settings'):
                return route.fulfill(json={'external':{'email':True,'google':google}})
            if path.endswith('/token'):
                return route.fulfill(json={'access_token':user,'refresh_token':'test','token_type':'bearer','expires_in':3600,'user':{'id':user,'app_metadata':{'provider':'email'}}})
            if path.endswith('/of_claim_intro'):
                assert req.headers['authorization']=='Bearer '+user
                first=user not in receipts
                receipts.add(user)
                return route.fulfill(json=first)
            if path.endswith('/authorize'):
                return route.fulfill(body='provider')
            return route.fulfill(json={})
        page.route('https://*.supabase.co/**',service)
        page.route('**/api/session',lambda r:r.fulfill(status=404))
        page.goto('http://localhost:8081/')
        page.wait_for_selector('#firstEmail:enabled')
        return page

    page=launch('google')
    page.click('#firstGoogle')
    page.wait_for_url('**/authorize?**')
    params=parse_qs(urlparse(page.url).query)
    assert params['provider']==['google'] and params['code_challenge']
    assert params['redirect_to']==['http://localhost:8081/']
    page.close()
    for user,first in [('a',True),('a',False),('b',True)]:
        page=launch(user,False)
        assert page.is_disabled('#firstGoogle')
        page.click('#firstEmail')
        page.fill('#emailBox input[type=email]','fixture@example.invalid')
        page.fill('#emailBox input[type=password]','fixture-password')
        page.click('#emailBox button[type=submit]:first-of-type')
        page.fill('#nickname','Player')
        page.click('#profileForm button')
        page.click('#enterStadium')
        page.wait_for_selector('#arrival',state='detached')
        assert page.evaluate('ofCinema.open')==first
        assert page.is_visible('#ofWelcome')==first
        page.close()
    assert receipts=={'a','b'}
    print('Google redirect fixture, disabled provider, two accounts and second device passed')

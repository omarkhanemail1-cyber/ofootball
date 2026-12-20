"""Browser fixtures only. No email or form submission reaches a provider."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':840,'height':420},has_touch=True)
    page.set_default_timeout(14000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/api/session',lambda r:r.fulfill(status=404))
    backups=[]
    submitted=[]
    group=[]
    def backend(r):
        url=r.request.url
        if '/signup' in url:
            r.fulfill(json={'id':'fixture','identities':[]})
        elif url.endswith('/rpc/of_game22'):
            req=r.request.post_data_json
            assert r.request.headers['authorization']=='Bearer fixture'
            if req['op']=='save':
                backups.append(req['payload'])
                r.fulfill(json={'revision':1})
            elif req['op']=='finish':
                submitted.append(req['payload'])
                r.fulfill(json={'ok':True})
            elif req['op']=='friends' and group:
                r.fulfill(json=[{'id':'abcdef123456','challenge':'test','seed':2,'joined':True,'host':False,'cup':True,'mine':[6,0] if submitted else None}])
            elif req['op']=='friends':
                r.fulfill(json=[{'id':'abcdef123456','challenge':'test','seed':2,'joined':False,'host':False}])
            else:
                r.fulfill(json={'revision':0})
        elif url.endswith('/settings'):
            r.fulfill(json={'external':{'email':True,'google':True,'facebook':False,'apple':False}})
        elif url.endswith('/of-instagram'):
            r.fulfill(json={'enabled':False})
        elif '/token?' in url:
            r.fulfill(json={'access_token':'fixture','refresh_token':'refresh','token_type':'bearer','expires_in':3600,'user':{'id':'fixture','app_metadata':{'provider':'email'}}})
        elif '/logout' in url:
            r.fulfill(status=204)
        else:
            r.fulfill(status=400,json={'error':'invalid_request'})
    page.route('https://*.supabase.co/**',backend)
    page.goto('http://localhost:8081')
    run=page.evaluate
    run("ofWelcome.style.display='none';show('home')")
    page.locator('[data-category="1"]').click()
    page.get_by_text('Sign in and privacy',exact=True).click()
    page.wait_for_function("document.querySelector('#ofCloudLogin')?.textContent.includes('Setup pending')")
    assert page.get_by_text('Sign in with Google',exact=True).is_enabled()
    assert page.get_by_text('Apple · Setup pending',exact=True).is_disabled()
    page.locator('#ofCloudLogin input[type=email]').fill('fixture@example.invalid')
    page.locator('#ofCloudLogin input[type=password]').fill('only-a-fixture')
    page.get_by_text('Create account',exact=True).click()
    page.wait_for_function("ofCloudLogin.textContent.includes('Check your email to confirm')")
    page.locator('#ofCloudLogin input[type=password]').fill('only-a-fixture')
    page.get_by_text('Sign in with email',exact=True).click()
    page.get_by_text('Signed in with email',exact=True).wait_for()
    assert run("!localStorage.getItem('of.auth.session')")
    page.get_by_text('Back up now',exact=True).click()
    page.get_by_text('Backup complete.',exact=True).wait_for()
    assert len(backups)==1 and 'ofPersonalRecordsV1' in backups[0]['snapshot']
    assert 'fixture' not in str(backups)
    page.get_by_text('Refresh friends',exact=True).click()
    page.get_by_text('Join friend',exact=True).wait_for()
    assert page.get_by_text('Mute friend',exact=True).count()==1
    group.append(True)
    page.get_by_text('Refresh friends',exact=True).click()
    rivals=set()
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    for i in [1,2,3]:
        page.get_by_text('Group match '+str(i)+'/3',exact=True).wait_for(state='attached')
        page.get_by_text('Play challenge',exact=True).evaluate('b=>b.click()')
        rivals.add(run('awayClub'))
        run("kickoffSide=null;score=[2,0];seconds=matchDuration-1;tick();show('home')")
    page.get_by_text('Group complete',exact=True).wait_for(state='attached')
    assert len(rivals)==3 and len(submitted)==1 and submitted[0]['score']==[6,0]
    page.locator('[data-category="5"]').click()
    page.locator('#deviceTest summary').click()
    run("Object.defineProperty(navigator,'getGamepads',{value:()=>[{mapping:'standard',connected:true,axes:[1,0],buttons:[{pressed:true},{},{},{pressed:true}]}]})")
    page.wait_for_function("deviceTest.textContent.includes('Tested 3/10')&&deviceTest.textContent.includes('Skill')")
    pad=page.locator('#deviceTest div')
    pad.scroll_into_view_if_needed()
    box=pad.bounding_box()
    cdp=page.context.new_cdp_session(page)
    contacts=[{'x':box['x']+30+i*70,'y':box['y']+60,'id':i} for i in (1,2)]
    for n in [1,2]:
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':contacts[:n]})
    page.wait_for_function("deviceTest.textContent.includes('Multi-touch detected')")
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.set_viewport_size({'width':420,'height':840})
    page.wait_for_function("deviceTest.textContent.includes('Rotation detected')&&deviceTest.textContent.includes('Fingers now 0')")
    page.set_viewport_size({'width':840,'height':420})
    page.locator('[data-category="1"]').click()
    with page.expect_navigation():
        page.get_by_text('Sign out',exact=True).click()
    page.wait_for_function("!sessionStorage.getItem('of.auth.session')")
    assert not errors,errors
    browser.close()

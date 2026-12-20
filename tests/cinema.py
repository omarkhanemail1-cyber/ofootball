"""Run against local server on :8081 or pass deployed root URL as first argument."""
import shutil
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width':1190,'height':660},ignore_https_errors=True)
    page.set_default_timeout(20000)
    run = page.evaluate
    errors = []
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto(url,wait_until='domcontentloaded')
    page.wait_for_function("document.querySelector('#ofCinema')")
    page.wait_for_load_state('load')
    page.wait_for_function("document.querySelector('#ofCinema video')?.currentTime>0")
    page.locator('#ofCinema .exit').click()
    assert page.locator('#ofWelcome').is_visible()
    run("""window.starts=0;window.originalStart=startMatch;
        startMatch=(...a)=>{starts++;return originalStart(...a)};
        window.film=()=>document.querySelector('#ofCinema video');
        ofNext.click();ofAge.selectedIndex=18;ofNext.click();ofSkip.click();
        window.prepare=()=>{show('preparedKickoff');document.querySelector('#preparedKickoff .primary').click()};void 0""")
    def check_video(duration):
        page.wait_for_function("film() && film().currentTime>.15 && !film().paused")
        assert run('film().duration')==duration
        page.wait_for_function("film().textTracks[0].cues?.length>2")
        assert run("film().videoWidth===1280 && film().videoHeight===720")
        assert run("ofCinema.scrollWidth<=innerWidth && ofCinema.scrollHeight<=innerHeight+1")
        assert run("film().textTracks[0].mode==='showing'")
    def click(cls):
        page.locator('#ofCinema .'+cls).click()
    def complete():
        run('film().playbackRate=4; film().currentTime=film().duration-.85')
        page.wait_for_function("!ofCinema.open")

    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    page.get_by_text('Preview walkout · 15s',exact=True).click()
    check_video(15)
    click('toggle')
    assert run('film().paused')
    click('sound')
    assert run('film().muted')
    click('sound')
    run("let s=ofCinema.querySelector('input');s.value=.35;s.dispatchEvent(new Event('input'))")
    assert run('film().volume===.35')
    click('cc')
    assert run("film().textTracks[0].mode==='hidden'")
    click('cc')
    click('replay')
    page.keyboard.press('Escape')
    assert run('starts===0 && !ofCinema.open')
    run('prepare()')
    check_video(15)
    click('replay')
    assert run('starts===0')
    complete()
    assert run("starts===1 && document.querySelector('#match.active')!==null")
    run("prepare();let skip=ofCinema.querySelector('.exit');skip.click();skip.click()")
    assert run('starts===2')
    page.route('**/missing-intro.mp4',lambda route:route.abort())
    run("prepare();film().src='missing-intro.mp4'")
    page.wait_for_function('starts===3')
    assert run('!ofCinema.open')
    print('Walkout, controls, completion, skip, failure passed',errors,flush=True)
    assert not errors
    if '--intro-only' in sys.argv:
        browser.close()
        sys.exit()
    for width,height in [(360,740),(740,360),(1280,720)]:
        page.set_viewport_size({'width':width,'height':height})
        run("show('home')")
        page.locator('#home').get_by_text('Watch trailer · 40s',exact=True).click()
        check_video(40)
        click('replay')
        if width==1280:
            complete()
        else:
            click('exit')
        assert run("starts===3 && !ofCinema.open")
    page.goto(url+'?film=ad')
    run("window.film=()=>document.querySelector('#ofCinema video');void 0")
    page.wait_for_selector('#ofCinema[open]')
    if run('film().paused'):
        click('toggle')
    check_video(40)
    click('exit')
    assert not errors,errors
    page.goto(url)
    page.wait_for_function("document.querySelector('#ofCinema video')?.currentTime>0")
    run("document.querySelector('#ofCinema video').playbackRate=8")
    page.wait_for_function('!ofCinema.open')
    assert run("!ofWelcome.hidden && ofTitle.textContent.includes('WELCOME')")
    print('Trailer, standalone and responsive layouts passed')
    browser.close()

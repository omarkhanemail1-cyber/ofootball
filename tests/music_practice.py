"""Run against a served copy with python tests/music_practice.py [url]."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    t=browser.new_page(viewport={'width':375,'height':740})
    t.set_default_timeout(7000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081',wait_until='domcontentloaded')
    t.get_by_label('Music controls').click()
    t.locator('#musicControls button').nth(1).click()
    t.wait_for_function("ofMusic.title==='Fast Lane'")
    t.locator('#musicControls button').first.click()
    t.wait_for_function("ofMusic.title==='Golden Kickoff'")
    t.locator('#musicControls button').last.click()
    t.locator('#musicControls input').fill('19')
    t.reload(wait_until='domcontentloaded')
    assert t.locator('#musicControls input').input_value()=='19'
    assert t.locator('#musicControls button').last.get_attribute('aria-pressed')=='true'
    t.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    t.evaluate("document.body.classList.remove('arriving'); document.getElementById('arrival')?.remove(); ofWelcome.style.display='none';show('tutorial')")
    t.get_by_text('Passing practice',exact=True).first.evaluate('b=>b.click()')
    assert t.locator("#passPractice").is_visible()
    assert t.evaluate("training && !paused && document.querySelector('#match.active')!==null")
    for i in range(5):
        t.evaluate("pass()")
        t.wait_for_function("!flight")
        print(t.evaluate("[practiceCount,possession,seconds]"))
        assert t.evaluate('practiceCount')==i+1
    assert t.evaluate("seconds===0 && passPractice.textContent.includes('complete')")
    t.evaluate('startMatch()')
    assert t.evaluate('!training && passPractice.hidden')
    assert not errors,errors
    print('Controls and passing practice passed')

"""Run against port 8081 or pass a deployed game URL."""
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1100,'height':700})
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(argv[1] if len(argv)>1 else 'http://localhost:8081')
    run=page.evaluate
    page.wait_for_function('window.playDirectory && window.street')
    run("ofWelcome.style.display='none';show('home')")
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    page.locator('#playDirectory summary').click()
    page.locator('#playDirectory').get_by_text('Street football & shooting targets',exact=True).click()
    page.get_by_text('Start street game',exact=True).click()
    page.keyboard.press('Space')
    page.wait_for_function("street.querySelector('output').textContent.includes('1/5')")
    page.locator('#ofFeaturePage button').first.click()
    page.wait_for_function("document.querySelector('#home #street')")
    assert run("['Belgium','Australia','Austria'].every(c=>nationalSquad(c).length>20)")
    run("gamePlan.querySelector('select').selectedIndex=1;gamePlan.querySelector('select').onchange()")
    assert run("teamPlan==='Press' && gamePlan.innerText.includes('CPU')")
    run("gamePlan.querySelector('button:last-child').click()")
    assert run("homeClub!==awayClub&&kits!==null&&document.getElementById('kits').classList.contains('active')")
    run("show('home');career21.querySelector('button').click();kickoffSide=null")
    assert run("scoreHome.textContent.length===3 && scoreAway.textContent.length===3 && !field.querySelector('output').hidden")
    page.keyboard.press('p')
    assert run('paused')
    run('ofMiniPause.click()')
    assert run('!paused')
    run("score=[3,0];seconds=matchDuration-1;tick();tick()")
    assert run("day16Records.coins===500 && day16Records.goals===3 && JSON.parse(localStorage.ofCareer21).badges.length===1")
    run("document.getElementById('match').classList.add('ofPseudoFullscreen');matchExitFull.click()")
    assert run("!document.getElementById('match').classList.contains('ofPseudoFullscreen')")
    run("resetMatch();kickoffSide=null;seconds=Math.floor(matchDuration/2)-1;tick()")
    page.wait_for_function("attackSign===-1")
    run("show('home')")
    page.get_by_text('Comeback challenge',exact=True).evaluate('b=>b.click()')
    assert run("score[1]===3 && seconds>matchDuration/2 && ofHalfPlayed")
    assert not errors,errors
    browser.close()

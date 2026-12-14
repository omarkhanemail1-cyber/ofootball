"""Serve the game on 8081. Test balances are isolated in a fresh browser context."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda m:None)
    run=page.evaluate
    def wait(expr):
        page.wait_for_function(expr,timeout=12000)
        assert not errors,errors
    def select_button(label):
        page.get_by_text(label,exact=True).first.evaluate('el=>el.click()')
    page.goto('http://localhost:8081/?birthday-preview')
    wait("typeof legendMarket!=='undefined'")
    select_button("Switch 3D / classic")
    run("""ofWelcome.style.display='none';show('home');
      window.panelFor=title=>[...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent.includes(title));
      panelFor('Development roadmap').open=true;panelFor('Keyboard guide').open=true;ofDatabase.parentElement.open=true""")
    wait("panelFor('Development roadmap').textContent.includes('596 accepted')")
    assert run("panelFor('Keyboard guide').textContent.includes('kick off') && ofDatabase.textContent.includes('distinct teams')")
    assert run("ofQuickTools.querySelectorAll('button').length>=3")
    run("show('moves');moveSearch.value='dribbling';moveSearch.oninput()")
    assert run("moveGrid.children.length>0 && moveGrid.children.length<moveData.length")
    run("show('home');ofTheme.value='dark';ofTheme.dispatchEvent(new Event('change'))")
    assert run("document.body.classList.contains('of-dark-home')")
    run("""window.calendarPanel=panelFor('Birthday selector');calendarPanel.open=true;
      window.dateParts=[...calendarPanel.querySelectorAll('select')];""")
    wait("calendarPanel.open")
    run("""dateParts[1].value='2004';dateParts[2].value='02';calendarPanel.onchange();
      dateParts[0].value='29';calendarPanel.onchange()""")
    assert run("calendarPanel.querySelector('output').value==='Valid date'")
    run("dateParts[1].value='2003';calendarPanel.onchange()")
    assert run("dateParts[0].length===29 && !dateParts[0].value")
    run("calendarPanel.open=false")
    wait("dateParts.every(d=>!d.value)")
    assert run("!JSON.stringify(localStorage).includes('2004-02-29') && !JSON.stringify(sessionStorage).includes('2004-02-29')")
    run("ofDrillStart.click();for(let i=0;i<6;i++)ofDrillTry.click()")
    assert run("ofDrillResult.textContent.includes('/5')")
    run("day16Records.tokens=300000;day16Records.coins=100;day16RenderRecords();legendMarket.querySelectorAll('button')[1].click()")
    assert run("day16Records.tokens===0 && day16Records.coins===100 && JSON.parse(localStorage.getItem(day16RecordsKey)).signings.length===1")
    select_button('Play Legends XI vs Barcelona')
    assert run("nationalXI.home.some(p=>p.name==='Xavi')")
    run("show('home')")
    select_button('2015 · Barcelona vs Juventus')
    assert run("nationalXI.home.length===11 && nationalXI.home.some(p=>p.name==='Lionel Messi') && nationalXI.away[0].name==='Gianluigi Buffon'")
    wait("kickoffCountdown.textContent.length>0 && kickoffSide==='home'")
    run("kickoffAt=0")
    page.keyboard.press('j')
    wait("!flight && !kickoffSide")
    page.keyboard.down('ArrowUp')
    wait('heldMovement.size>0')
    page.keyboard.up('ArrowUp')
    wait('heldMovement.size===0')
    run("fullButton.click()")
    wait("document.fullscreenElement===document.getElementById('match')")
    run("seconds=matchDuration/2-1;tick()")
    assert run("getComputedStyle(halfTimePanel).display!=='none'")
    wait("kickoffSide==='away' && !paused")
    assert run("seconds===matchDuration/2")
    run("kickoffAt=0;takeAwayKickoff()")
    assert run("flight?.side==='away'")
    run("""flight=null;ofRecordMatchEvent('play','away',20,false);
      seconds=matchDuration-1;tick()""")
    assert run("finalScoreCard.textContent.includes('OSN') && finalScoreOverlay.clientHeight>0 && ofTable.textContent.includes('Pts')")
    select_button('▶ Watch highlights')
    wait("replayEditor.open && replayEditor.querySelector('output').value.endsWith(' s')")
    run("""const trim=replayEditor.querySelectorAll('input')[1];trim.value=3;trim.dispatchEvent(new Event('input'))""")
    assert run("replayEditor.querySelector('output').value==='0.4 s'")
    select_button('Back to match report')
    run("document.exitFullscreen()")
    wait("!document.fullscreenElement")
    assert not errors,errors
    browser.close()

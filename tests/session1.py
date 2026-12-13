"""Run with Python Playwright and Chromium against a local server on port 8081."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:8081")
    run = page.evaluate
    # Keep this suite on the classic renderer. Session 2 tests WebGL separately.
    page.get_by_text("Switch 3D / classic", exact=True).evaluate("b=>b.click()")
    run("document.getElementById('ofWelcome').style.display='none'")
    run("startMatch(); tackle(); shoot(); pass(); tick()")
    assert run("kickoffSide==='home' && seconds===0 && !flight && possession==='home'")
    run("kickoffAt=0")
    page.keyboard.press("j")
    page.wait_for_function("!kickoffSide && !flight && possession==='home' && activePlayer!==9", timeout=3000)
    assert run("""() => {
        place(7,52,50); moveBall(52,50); possession='loose';
        return recoverLooseBall(performance.now()) && possession==='home' && activePlayer===7;
    }""")
    assert run("""() => {
        moveBall(90,65); place(11,96,50);
        supportAI(.016);
        const keeper=players[11];
        if(keeper.x>=96 || keeper.y<=50)return false;
        const pairs=markingState.pairs;
        if(pairs.size!==8 || new Set(pairs.values()).size!==8)return false;
        activePlayer=pairs.values().next().value;
        players[markingState.press].dismissed=true;
        const oldPress=markingState.press;
        supportAI(.016);
        players[oldPress].dismissed=false;
        return markingState.press!==oldPress && ![...markingState.pairs.values()].includes(activePlayer);
    }""")
    run("resetMatch(); kickoffAt=0")
    page.get_by_role("button", name="Pass", exact=True).first.tap(timeout=3000)
    assert run("!kickoffSide")
    run("finishLineGoal('home',9,true); finishLineGoal('home',9,true)")
    assert run("score[0]===1 && paused && !!goalCelebration")
    page.wait_for_function("kickoffSide==='away' && !goalCelebration && !paused", timeout=6000)
    assert run("ballPos.x===50 && ballPos.y===50 && possession==='away'")
    run("kickoffAt=0; takeAwayKickoff()")
    assert run("flight?.side==='away' && !kickoffSide")
    run("say('GOAL!'); say('Shot wide')")
    assert run("refereeNotice.textContent==='GOAL!'")
    run("homeClub='Brazil'; awayClub='Japan'")
    page.wait_for_function("document.getElementById('ofFlags').textContent.includes('🇧🇷 Brazil  vs  🇯🇵 Japan')", timeout=2000)
    run("seconds=matchDuration-1; tick(); tick()")
    assert run("day16Records.played===1 && day16Records.wins===1")
    page.reload()
    assert run("day16Records.played===1 && day16Records.cleanSheets===1")
    assert not errors, errors
    browser.close()

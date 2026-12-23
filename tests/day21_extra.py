"""Run deterministic match, collection and opt-in tests on a disposable profile."""
from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(has_touch=True,viewport={'width':980,'height':550})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.set_default_timeout(12000)
    page.goto('http://localhost:8081')
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    run=page.evaluate
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    run("""ofWelcome.style.display='none';show('home');ofBracket.click();
        const s=career21.querySelector('select');s.selectedIndex=1;s.onchange();
        const c=celebrate21.querySelector('select');c.selectedIndex=2;c.onchange()""")
    assert run("ofBracketResult.textContent.includes(' vs ') && celebrate21.textContent.includes('Team wave')")
    run("""window.winMystery=()=>{career21.querySelector('button').click();kickoffSide=null;score=[3,0];updateScore();seconds=matchDuration-1;tick()};
      for(let i=0;i<5;i++){const rows=[...career21.querySelectorAll('details li')];if(rows.filter(el=>el.textContent.includes('1 in '+(5-i))).length!==5-i)throw Error('odds');winMystery()}""")
    assert run("""day16Records.gems===30000&&day16Records.coins===2002500&&day16Records.tokens===1000000&&
      JSON.parse(localStorage.ofCareer21).badges.length===5&&career21.querySelector('button').disabled&&
      career21.textContent.includes('Sponsor trophy earned') && finalScoreCard.textContent.includes('Jackpot')""")
    assert run('''document.querySelectorAll('.tokenStage span').length===5&&
      document.querySelectorAll('.tokenStage b').length===3&&document.querySelector('.tokenStage svg')&&
      document.querySelector('.jackpotFilm').open&&document.querySelector('.tokenStage').getAnimations({subtree:true}).length===8''')
    page.reload()
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    assert run("day16Records.gems===30000 && career21.querySelector('button').disabled")
    run("ofWelcome.style.display='none';startMatch();kickoffSide=null")
    page.locator('#ofMiniPause').tap()
    assert run('paused')
    page.locator('#ofMiniPause').tap()
    assert run('!paused')
    assert run("""() => {
      const original=chase,wall=[];
      try{
        chase=(i,x,y)=>{if(Math.abs(x-(70+9.15/1.32))<.01)wall.push(y)};
        startMatchFreeKick({side:'home',victim:9,x:70,y:50});restartFrame(performance.now(),.02);
        if(new Set(wall).size!==3)return false;
      }finally{chase=original}
      const f={defender:14,severity:.7,x:70,y:50};
      disciplineFoul(f);disciplineFoul(f);
      if(!players[14].dismissed||!cardEvent.secondYellow)return false;
      restartMode='keeper';keeperDeadBall=true;possession='home';place(13,9,50);restartFrame(performance.now(),.02);
      if(players[13].x<16)return false;
      restartMode=null;possession='away';awayCarrier=15;activePlayer=5;
      place(5,40,50);place(15,43,50);moveBall(43,50);
      beginChallenge();challengeStart-=620;
      document.dispatchEvent(new KeyboardEvent('keyup',{key:' '}));
      return slideVisual?.i===5 && challengeBar.hidden;
    }""")
    run("resetMatch();kickoffSide=null;show('home')")
    page.get_by_text('Launch sandbox ball',exact=True).evaluate('b=>b.click()')
    assert run("""[...document.querySelectorAll('canvas')].some(c=>c.width===320&&c.height===150&&c.getContext('2d').getImageData(0,0,1,1).data[3])""")
    assert run("""[...document.querySelectorAll('textarea')].some(t=>t.readOnly&&!t.value)""")
    assert not errors,errors
    browser.close()

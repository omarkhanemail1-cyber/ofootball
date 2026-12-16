"""Day 22 scripted fixtures, fresh browser storage. Serve on port 8081."""
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':1000,'height':560},has_touch=True)
    page.set_default_timeout(12000)
    run=page.evaluate
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto(argv[1] if len(argv)>1 else 'http://localhost:8081')
    page.wait_for_function('window.careers22 && window.plan22')
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    run("ofNext.click();ofAge.selectedIndex=18;ofNext.click()")
    assert run("ofTitle.textContent.includes('WELCOME')")
    run("ofSkip.click();show('home');ofCupEntry.click()")
    run("""window.btn=t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t).click();
        window.drawPanel=()=>cupContent.querySelector('details');
        drawPanel().querySelectorAll('select')[1].selectedIndex=5;btn('Swap countries')""")
    assert run("cupContent.querySelectorAll('details')[1].textContent.includes('Switzerland')")
    run("btn('Shuffle draw')")
    assert run("new Set([...cupContent.querySelectorAll('details button')].slice(3).map(b=>b.textContent)).size===48")
    run("btn('Restore original draw');cupContent.querySelectorAll('details')[1].querySelector('button').click()")
    assert run("cupContent.textContent.includes('Group match')")
    run("document.querySelector('.logo').click()")
    assert run("document.getElementById('home').classList.contains('active')")
    run("""btn('Red card');btn('Play on');btn('Penalty');
       const reminder=records22.querySelector('select');reminder.selectedIndex=1;reminder.onchange()""")
    assert run("referee22.textContent.includes('3/3') && JSON.parse(localStorage.ofSeason22).remind===15")
    run("""window.endFixture=(h,a)=>{kickoffSide=null;score=[h,a];seconds=matchDuration-1;tick();tick()};
      btn('Play player fixture');kickoffSide=null;plan22.click();
      awardRows[1].goals=1;ofReplayFrames=[{p:players.map(p=>[p.x,p.y,false]),b:[80,50]}];
      ofRecordMatchEvent('goal','home',1,false);endFixture(1,0)""")
    assert run("day16Records.coins===500 && teamPlan==='Press' && minute22.textContent.includes('90') && week22.textContent.includes('24 m')")
    assert run("finalScoreCard.textContent.includes('PLAYER OF THE MATCH')&&day16Records.cleanSheets===1")
    run("show('home');btn('Play manager fixture');endFixture(1,1)")
    assert run("day16Records.coins===700 && day16Records.conceded===1")
    run("show('home');btn('Play manager fixture');endFixture(0,1)")
    assert run("day16Records.coins===700 && day16Records.conceded===2 && day16Records.xp===39")
    run("""for(let i=0;i<3;i++){show('home');btn('Play manager fixture');endFixture(1,0)}
        show('home');btn('Play player fixture');endFixture(1,0);show('home');btn('Play player fixture');endFixture(1,0)""")
    assert run("careers22.textContent.includes('1 titles')&&careers22.textContent.includes('+1 passing')&&records22.textContent.includes('Level 2')")
    run("show('home');homeClub='Barcelona';formation.value='4-4-2';show('lineup');btn('Save club and starting XI')")
    assert run("JSON.parse(localStorage.ofMyClub).xi.Barcelona.length===11")
    page.reload()
    page.wait_for_function("window.records22")
    assert run("formation.value==='4-4-2' && day16Records.conceded===2 && records22.querySelectorAll('li').length===8")
    run("ofWelcome.style.display='none';show('home');startMatch();kickoffSide=null")
    assert run("""() => {
      const original=requestAnimationFrame;
      try{
       window.requestAnimationFrame=()=>0;autoWasEligible=true;autoLastInput=performance.now();autoActionAt=autoLastInput+20000;
       autoFrame(autoLastInput+6999);if(autoPlaying)return false;
       autoFrame(autoLastInput+7000);if(!autoPlaying)return false;
       autoManual();return !autoPlaying;
      }finally{window.requestAnimationFrame=original}
    }""")
    assert run("""() => {
      for(const side of ['home','away']){
       const base=side==='home'?0:11,def=11-base;
       moveBall(50,50);
       for(let i=0;i<11;i++)place(def+i,base?25:75,50);
       for(let i=0;i<11;i++){
        const p=players[base+i];p.x=base?15:85;
        if(!offsideAt(players[base],p,side))return false;
        p.x=base?25:75;if(offsideAt(players[base],p,side))return false;
       }
      }
      return true;
    }""")
    assert not errors,errors
    browser.close()

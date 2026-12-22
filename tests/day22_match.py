from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(has_touch=True,viewport={'width':900,'height':430},is_mobile=True)
    run=page.evaluate
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto('http://localhost:8081')
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    run("ofWelcome.style.display='none';show('home')")
    invalid=run("""[...d5Teams].filter(team=>{
      const xi=chooseNationalXI(team);
      return xi.length!==11||new Set(xi.map(p=>p.number)).size!==11||xi[0].position!=='GK'||xi.some(p=>!p.name||!Number.isFinite(p.rating))
    })""")
    assert not invalid,invalid
    run("startMatch();kickoffSide=null;ofBoard.value='gold';ofBoard.onchange()")
    assert run("getComputedStyle(scoreHome.nextElementSibling).backgroundColor==='rgb(255, 220, 112)'")
    assert run("""() => {
      const raf=requestAnimationFrame,review=reviewMatchIncident;
      try{
       window.requestAnimationFrame=()=>0;
       reviewMatchIncident=(kind,fn)=>fn();
       for(const outcome of ['goal','miss','save']){
        resetMatch();kickoffSide=null;
        startMatchPenalty({side:'home',victim:9});restartTime=0;aim=[1,0];takeMatchPenalty(.8);
        for(let i=12;i<22;i++)place(i,60,5+(i-12)*8);
        const now=performance.now();lastFrame=now-50;
        flight.elapsed=flight.duration-.01;flight.goalRoll=outcome==='save'?1:0;flight.goalChance=.75;
        flight.targetY=outcome==='miss'?60:50;moveBall(98,50);place(11,99,50);
        gameplayFrame(now);
        if(outcome==='goal'&&score[0]!==1)throw Error('goal');
        if(outcome==='miss'&&restartMode!=='keeper')throw Error('miss');
        if(outcome==='save'&&awardRows[11].saves!==1)throw Error('save');
       }
       resetMatch();kickoffSide=null;
       startMatchFreeKick({side:'home',victim:6,x:63,y:50,indirect:true});restartTime=0;takeDirectFreeKick(.9);
       if(flight?.kind!=='pass')throw Error('indirect');
       resetMatch();kickoffSide=null;activePlayer=6;possession='home';place(6,45,50);moveBall(45,50);
       for(let i=0;i<11;i++)if(i!==6)place(i,45,50);
       place(7,58,50);place(8,58,65);
       for(let i=11;i<22;i++)place(i,90,80);
       place(12,51,50);
       if(day6SelectOutlet(6,false)!==8)throw Error('lane');
       day6LastOutlet={from:8,to:6,at:performance.now()};
       if(day6SelectOutlet(6,false)===8)throw Error('loop');
       return true;
      }finally{requestAnimationFrame=raf;reviewMatchIncident=review}
    }""")
    run("resetMatch();kickoffSide=null;activePlayer=6;place(6,50,50);moveBall(50,50);possession='home';nextSkill=0")
    page.locator('#ofSkill22').tap(timeout=6000)
    assert run('nextSkill>0')
    run("possession='home';controlGrace=performance.now()+10000;moveBall(players[6].x,players[6].y);window.passed=false;const realPass=pass;pass=(through)=>{window.passed=through;return realPass(through)}")
    page.locator('#ofTouchActions button').nth(1).tap(timeout=6000)
    assert run('window.passed')
    assert not errors,errors
    browser.close()

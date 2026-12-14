"""Deterministic match situations with normal simulation functions."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto('http://localhost:8081')
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    run=page.evaluate
    run("ofWelcome.style.display='none';startMatch();kickoffSide=null")
    assert run("""() => {
      const targets=new Map(),move=chase;
      try{
        chase=(i,x,y)=>targets.set(i,[x,y]);
        moveBall(70,33);
        players.slice(11).forEach((p,j)=>place(11+j,95,5+j*8));
        nearbySupport(.02,'home');
        const runs=[...targets.values()];
        if(!runs.some(([x,y])=>x===85&&y===31)||!runs.some(([x,y])=>x===79&&y===50))return false;
        targets.clear();
        moveBall(80,50);coordinatedPress(.02,'away');
        return targets.size===10&&[...targets.values()].every(([x,y])=>y>=29&&y<=71);
      }finally{chase=move;}
    }""")
    assert run("""() => {
      const raf=window.requestAnimationFrame;
      try{
        window.requestAnimationFrame=()=>0;
        const now=performance.now();
        lastFrame=now-50;
        moveBall(94,52);
        players.slice(12).forEach((p,j)=>place(12+j,65,10+j*5));
        place(11,95,50);
        const shot=flight={kind:'shot',side:'home',x:80,y:50,targetY:53,elapsed:.7,duration:1,
          power:.4,goalRoll:1,goalChance:0,awardShooter:9};
        gameplayFrame(now);
        if(!shot.keeperDive || awardRows[11].saves!==1)return false;
        restartMode=null;possession='home';activePlayer=9;
        place(12,94,50);place(11,96,45);moveBall(93.9,50);
        flight={...shot,targetY:50,elapsed:.7,keeperDive:false};
        gameplayFrame(now+50);
        return awardRows[12].blocks===1 && awardRows[11].saves===1;
      }finally{window.requestAnimationFrame=raf;}
    }""")
    run("seconds=matchDuration-1;tick()")
    assert run("awardPanel.textContent.includes('1 save') || awardPanel.textContent.includes('1 block')")
    assert run("JSON.parse(localStorage.ofTopResults).length===1")
    assert not errors,errors
    browser.close()

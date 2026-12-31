"""Isolate individual situations in the production classic engine."""
from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.goto('http://localhost:8081')
    p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    r=p.evaluate
    r("""ofNext.click();ofAge.value='16';ofDevice.value='Phone';ofNext.click()""")
    assert r("ofTitle.textContent!=='PLAYER SETUP'")
    r("""ofWelcome.style.display='none';show('home');
    window.tap26=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.endsWith(t)).click();
    ofGlobalSearch.value='Celtic';ofGlobalSearch.dispatchEvent(new Event('input'));
    ofSearchResults.querySelectorAll('button')[1].click();
    document.querySelector('[aria-label="Key for Sprint"]').value='z';
    document.querySelector('[aria-label="Key for Pause"]').value='b';
    document.querySelector('[aria-label="Key for Pass"]').value='v';
    tap26('Apply action keys')""")
    assert r("actionBindings.j==='v'&&actionBindings.shift==='z'")
    p.reload()
    assert r("ofFavorites.textContent.includes('Celtic')&&actionBindings.j==='v'")
    p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    r("""ofWelcome.style.display='none';show('home');
    window.tap26=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.endsWith(t)).click();
    window.section26=t=>[...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent.endsWith(t));
    for(const b of document.querySelectorAll('[data-category]')){
      b.click();if([...ofCategoryArea.children].filter(c=>!c.hidden).length>1)throw Error('panels');
    }
    tap26('Recommend');tap26('Save prediction for next match');
    ofContrast.click();ofMotion.click();ofKitClub.value='Celtic';ofKitClub.onchange();
    ofClasico.click()""")
    assert r("""homeClub==='Barcelona'&&awayClub==='Real Madrid'&&document.body.classList.contains('of-reduced')
      &&document.body.classList.contains('of-contrast')&&ofPreviewhome.style.background.length>0
      &&section26('Derby collection').textContent.includes('Clásico')
      &&section26('Match prediction').textContent.includes('Next match')
      &&section26('Difficulty recommendation').textContent.includes('three matches')""")
    r("show('home');ofCupEntry.click()")
    assert r("cupContent.querySelectorAll('details:not(:first-child) button').length>=48")
    r("""cupContent.querySelectorAll('details')[1].querySelector('button').click();
      [...cupContent.querySelectorAll('button')].find(b=>b.textContent.startsWith('Choose lineup')).click();
      const duration26=document.querySelector('select[onchange*="setMatchDuration"]');duration26.value='180';duration26.onchange()""")
    assert r("matchDuration===180&&ofRandomOpponent.hidden&&homeClub!==awayClub")
    r("startMatch();kickoffAt=0")
    p.keyboard.down('z')
    assert r('heldSprint')
    p.keyboard.up('z')
    p.keyboard.press('v')
    assert r('!kickoffSide&&!heldSprint')
    p.keyboard.press('b')
    assert r('paused')
    p.keyboard.press('b')
    assert r('!paused')
    print('Setup, navigation, favourites, fixture, World Cup and bindings passed',flush=True)
    r("""()=>{
     const raf=requestAnimationFrame;
     try{
      window.requestAnimationFrame=()=>0;
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      const now=performance.now();
      const start=()=>{resetMatch();kickoffSide=null;paused=false;flight=null;possession='home';activePlayer=6;moveBall(players[6].x,players[6].y)};
      for(const mode of ['short','cross','throw','keeper','normal','through']){
       start();
       for(let i=11;i<22;i++)place(i,97,96);
       if(mode==='short'||mode==='cross'){
        startCorner('home',5);pass(mode==='cross');restartFrame(now+2000,.03);
        check(!restartMode&&flight?.cornerDelivery,'corner '+mode);continue;
       }
       if(mode==='throw'){
        startThrow('home',40,2);pass();check(restartMode==='throw','early throw');restartSupply.readyAt=0;pass();check(!restartMode&&flight?.kind==='pass','throw');continue;
       }
       if(mode==='keeper'){keeperRestart('away');keeperDeadBall=true;distributeRestart()}
       else pass(mode==='through');
       check(flight?.kind==='pass',mode+' launch');
       const slot=flight.to;
       let t=now;
       for(let n=0;n<100&&flight;n++){lastFrame=t;t+=50;gameplayFrame(t)}
       check(possession==='home'&&activePlayer===slot&&controlGrace>t,mode+' reception '+possession+' '+slot+' '+activePlayer);
       place(14,ballPos.x,ballPos.y);gameplayFrame(t+30);
       check(possession==='home',mode+' retained');
      }
      start();possession='away';lastControlSide='home';moveBall(50,50);place(3,50,50);updateControl(now);
      check(activePlayer===3,'selection');
      start();awayClub='Aberdeen';difficulty='Beginner';const slow=difficultyFactor(),low=opponentQuality();
      difficulty='Legendary';check(difficultyFactor()>slow&&opponentQuality()>low,'difficulty');
      const weak=difficultyFactor();awayClub='Real Madrid';check(difficultyFactor()>weak,'strength');
      start();autoWasEligible=true;autoLastInput=now-6999;autoFrame(now);check(!autoPlaying,'early');
      heldMovement.add('w');autoFrame(now+9000);check(!autoPlaying,'held');heldMovement.clear();
      autoLastInput=now-7100;place(6,88,50);moveBall(88,50);autoActionAt=0;autoFrame(now);
      check(autoPlaying&&flight?.kind==='shot','shoot');
      flight=null;possession='away';awayCarrier=14;place(14,88,50);autoActionAt=0;
      let tackled=false;const old=tackle;tackle=()=>{tackled=true};autoFrame(now+100);tackle=old;
      check(tackled,'auto tackle');
     }finally{window.requestAnimationFrame=raf}
    }""")
    p.keyboard.press('a')
    assert r('!autoPlaying')
    assert not errors,errors
    print('Set pieces, first touches, defender selection, difficulty and auto-play passed')


    # Offside is decided from the ball and second-last active opponent at the instant of the pass.
    r("""()=>{
      const check=(ok,label)=>{if(!ok)throw Error('offside: '+label)};
      const oldTraining=training;
      try{
        training=false;resetMatch();kickoffSide=null;paused=false;
        players.forEach((p,i)=>{p.dismissed=false;place(i,i<11?20:40,50)});
        const passer=players[5],receiver=players[6];
        for(let i=11;i<22;i++)place(i,40,50);
        place(11,99,50);place(12,60,50);moveBall(40,50);
        place(6,61,50);
        check(offsideAt(passer,receiver,'home'),'home attacker beyond second-last defender');
        place(6,60,50);
        check(!offsideAt(passer,receiver,'home'),'home attacker level with second-last defender');

        for(let i=11;i<22;i++)place(i,40,50);
        place(11,99,50);place(12,45,50);moveBall(70,50);
        place(6,70,50);
        check(!offsideAt(passer,receiver,'home'),'attacker level with ball');
        place(6,71,50);
        check(offsideAt(passer,receiver,'home'),'ball is ahead of the defensive line');

        for(let i=0;i<11;i++)place(i,60,50);
        place(0,1,50);place(1,40,50);moveBall(60,50);
        place(17,39,50);
        check(offsideAt(players[16],players[17],'away'),'away attacker beyond second-last defender');
        place(17,40,50);
        check(!offsideAt(players[16],players[17],'away'),'away attacker level with second-last defender');

        training=true;
        place(17,20,50);
        check(!offsideAt(players[16],players[17],'away'),'training mode disables offside');
      }finally{
        training=oldTraining;resetMatch();
      }
    }""")

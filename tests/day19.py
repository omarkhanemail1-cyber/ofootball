"""Day 19 browser integration. Serve the repository on port 8081."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(e.stack))
    run=page.evaluate
    def wait(condition):
        page.wait_for_function(condition, timeout=10000)
        assert not errors,errors
    def classic():
        page.get_by_text("Switch 3D / classic",exact=True).evaluate("b=>b.click()")
        run("document.getElementById('ofWelcome').style.display='none'")
    page.goto('http://localhost:8081/')
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    classic()
    assert run("Array.from(document.querySelectorAll('select')).some(s=>s.options[0]?.text==='YYYY' && s.options[s.length-1].value==='1950')")
    run("stadiumUpgrade.value='2';stadiumUpgrade.onchange()")
    run("""[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Matchday Extras')).click()""")
    assert run("ofExtras.open && !ofExtras.hidden")
    run("ofClasico.click()")
    assert run("homeClub==='Barcelona' && awayClub==='Real Madrid' && document.getElementById('kits').classList.contains('active')")
    assert run("""() => {
      const clubs=[...new Set([...Object.values(LEAGUES).flat(),...Object.keys(ofNationalColors)])];
      return clubs.every((club,i)=>{
        homeClub=club;awayClub=clubs[(i+1)%clubs.length];
        selectBestKits();
        const chosen=shirtContrast(kits.home,kits.away);
        return Number.isFinite(chosen) && chosen>=1 && bestKits.disabled &&
          ['home','away'].every(a=>['home','away'].every(b=>chosen>=shirtContrast(a,b)));
      });
    }""")
    run("show('home');document.querySelector('#universe input').value='Atala';document.querySelector('#universe button').click()")
    assert run("nationalSquad('Atala').length===18")
    run("""document.querySelector('#universe input[value="Barcelona"]').checked=true;
        [...universe.querySelectorAll('button')].find(b=>b.textContent==='Create league').click();
        [...universe.querySelectorAll('button')].find(b=>b.textContent==='Play next fixture').click()""")
    assert run("players.length===22 && nationalXI.away.length===11 && awayClub==='Atala'")
    run("kickoffSide=null;score=[3,1];seconds=matchDuration-1;tick();tick()")
    assert run("ofChallenges.textContent.includes('3/3') && universe.textContent.includes('Champions · Barcelona')")
    assert run("ofTable.textContent.includes('Barcelona · P 1 · GD 2 · Pts 3')")
    page.reload()
    page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
    classic()
    assert run("universe.textContent.includes('Champions · Barcelona') && stadiumUpgrade.value==='2'")
    run("""[...document.querySelectorAll('button')].find(b=>b.textContent==='Play cone dribbling').click()""")
    wait("practiceScore.textContent.includes('Gates')")
    run("""show('home');homeClub='Barcelona';awayClub='Real Madrid';ofCaptain.value='4';startMatch();
      Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads||[]});
      kickoffAt=0;window.pads=[{index:0,connected:true,mapping:'standard',buttons:[{pressed:true}],axes:[0,0]}]""")
    wait("!kickoffSide && possession==='home' && !flight && activePlayer!==9")
    run("window.pads[0].buttons=[];window.pads[0].axes=[0.8,0]")
    wait("heldMovement.size>0")
    run("""window.pads[0].axes=[0,0];window.pads[0].buttons=[{pressed:false},{pressed:true}]""")
    wait("chargeStart>0")
    run("""window.pads=[];window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:{index:0}}))""")
    assert run("!chargeStart && !flight && !heldSprint")
    wait("heldMovement.size===0")
    assert run("ofCaptainDisplay.textContent.includes(bigIdentity(3).name)")
    assert run("awardLastPass?.from===9 && awardLastPass.to===activePlayer")
    run("finishLineGoal('home',activePlayer)")
    assert run("paused && !!varReview && score[0]===0")
    wait("score[0]===1 && !!goalCelebration")
    assert run("awardRows[9].assists===1 && awardRows.reduce((s,p)=>s+p.goals,0)===1")
    run("goalCelebration=null;paused=false;seconds=matchDuration-1;tick()")
    assert run("ofMOTM.textContent.includes('1 goal') && !awardPanel.hidden")
    run("""resetMatch();kickoffSide=null;score=[1,0];seconds=Math.floor(matchDuration/2)-1;
         tick();pauseMatch();shoot();pass();tackle();tick();subToggle.click()""")
    assert run("!!halfTimePanel && paused && !flight && seconds===Math.floor(matchDuration/2) && subPanel.style.display==='none'")
    wait("!halfTimePanel && !paused && kickoffSide==='away'")
    assert run("score[0]===1 && possession==='away' && ballPos.x===50")
    run("""kickoffAt=0;takeAwayKickoff()""")
    assert run("flight?.side==='away'")
    run("""resetMatch();kickoffSide=null;awardRows[1].goals=2;subToggle.click();
       const out=subPanel.querySelector('select');out.value='1';out.onchange();
       [...subPanel.querySelectorAll('button')].find(b=>b.textContent==='Confirm substitution').click()""")
    assert run("nationalSubs===1 && !paused && retiredAwards[0].a.goals===2 && awardRows[1].goals===0")
    run("seconds=matchDuration-1;tick()")
    assert run("ofMOTM.textContent.includes(retiredAwards[0].identity.name) && ofMOTM.textContent.includes('2 goals')")
    run("resetMatch();kickoffSide=null;startMatchPenalty({side:'home',victim:9});takeMatchPenalty()")
    assert run("restartMode==='penalty' && !flight")
    assert run("""() => [-1,0,1].every(d=>{
      startMatchPenalty({side:'home',victim:9});restartTime=0;aim=[0,d];takeMatchPenalty(.8);
      return flight.penalty && Math.sign(flight.targetY-50)===d;
    })""")
    run("""resetMatch();kickoffSide=null;place(9,98,50);moveBall(55,50);
       players.slice(11).forEach((p,j)=>place(j+11,j?75:99,30))""")
    assert run("offsideAt(players[6],players[9],'home') && !offsideAt(players[6],{x:75},'home')")
    run("callOffside({side:'home'},98,50)")
    wait("restartMode==='free' && possession==='away' && freeKickState.indirect")
    run("resetMatch();kickoffSide=null;seconds=matchDuration-61;tick()")
    assert run("refereeNotice.textContent.includes('FINAL MINUTE')")
    assert run("""() => {
      const before=chase,targets=[];
      try{
        chase=(i,x,y)=>targets.push([i,x,y]);
        nearbySupport(.016,'home');
        return targets.some(([,x,y])=>x===56 && y===40) && targets.some(([,x,y])=>x===42 && y===60);
      }finally{chase=before;}
    }""")
    run("""possession='away';awayCarrier=20;place(20,60,44);moveBall(60,44);place(2,59,43);
      nextAIPass=Infinity;day7OpponentAttack(performance.now(),.02)""")
    assert run("ballPos.y>players[20].y && players[20].x!==60")
    assert not errors, errors
    browser.close()

from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport={'width':1000,'height':700})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.goto('http://localhost:8081')
    p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    r=p.evaluate
    r("""ofWelcome.style.display='none';show('home');
      window.box26=t=>[...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent.endsWith(t));
      window.press26=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.endsWith(t)).click();
      window.pick26=(s,v)=>{s.value=v;s.onchange()};
      pick26(box26('Local player profile').querySelector('select'),'Captain');
      pick26(box26('Clubhouse color themes').querySelector('select'),'gold');
      box26('Feedback draft').querySelector('textarea').value='Local test';
      press26('Prepare draft');press26('Launch sandbox ball');
      pick26(ofTheme,'red')""")
    assert r("""JSON.parse(localStorage.ofBonusV1).nick==='Captain'&&JSON.parse(localStorage.ofBonusV1).theme==='gold'
      &&box26('Feedback draft').querySelectorAll('textarea')[1].value.includes('Local test')
      &&document.querySelector('[aria-label="Gravity"]').parentElement.querySelector('canvas').getContext('2d').getImageData(10,10,1,1).data[3]>0""")
    r("""window.choose26=(el,t)=>el.selectedIndex=[...el.options].findIndex(o=>o.textContent.startsWith(t+' · '));
      choose26(ofCustomHome,'Barcelona');choose26(ofCustomAway,'Celtic');ofCustomPlay.click()""")
    assert r("homeClub==='Barcelona'&&awayClub==='Celtic'")
    r("show('home');ofRandomMatch.click()")
    assert r("homeClub!==awayClub")
    r("show('home');choose26(ofCustomHome,'Spain');choose26(ofCustomAway,'Brazil');ofCustomPlay.click()")
    assert r("homeClub==='Spain'&&awayClub==='Brazil'")
    r("""window.auto26=[...ofSettings.querySelectorAll('input')].find(n=>n.parentElement.textContent.includes('Auto play'));
      auto26.click();startMatch();kickoffSide=null;seconds=matchDuration/2-1;score=[1,0];tick()""")
    assert r("!batch1AutoEnabled&&!!halfTimePanel&&ofHalf.textContent.includes('Halftime')&&ofCoin.textContent.includes('Coin toss')")
    r("auto26.click();resetMatch();kickoffSide=null")
    assert r("seconds===0&&batch1AutoEnabled")
    r("score=[2,0];seconds=matchDuration-1;tick()")
    assert r("""ofGoal.textContent.includes('GOLAZO')&&ofResult.textContent.includes('Victory')&&ofForm.textContent==='W'&&ofHistory.textContent.includes('Winning streak: 1')""")
    r("show('home');ofRematch.click()")
    assert r("homeClub==='Spain'&&awayClub==='Brazil'")
    print('Profile, draft, lab, fixtures, timer, halftime and result checks passed',flush=True)
    r("startMatch();kickoffSide=null")
    result=r("""()=>{
     const raf=requestAnimationFrame;
     window.requestAnimationFrame=()=>0;
     try{
      const t=performance.now();
      const check=(ok,name)=>{if(!ok)throw Error(name)};
      const pace=s=>{players[6].pace=s;place(6,35,40);chase(6,60,40,.04);return players[6].x};
      check(pace(95)>pace(55),'pace');
      const passTime=v=>{
       activePlayer=6;possession='home';flight=null;restartMode=null;
       players[6].attributes={...players[6].attributes,PAS:v};
       place(6,35,40);place(8,50,50);moveBall(35,40);autoPassTarget=8;pass();autoPassTarget=-1;
       return flight.duration;
      };
      check(passTime(95)<passTime(55),'passing');
      flight=null;activePlayer=9;
      const keeperChance=rating=>{
       players[11].attributes={...players[11].attributes,REF:rating,DIV:rating};
       place(11,95,50);moveBall(80,50);
       const shot=flight={kind:'shot',side:'home',x:80,y:50,targetY:53,elapsed:0,duration:1,power:.4,awardShooter:9};
       lastFrame=t-20;gameplayFrame(t);return shot.goalChance;
      };
      const low=keeperChance(55),high=keeperChance(95);
      check(low>high&&high>0&&low<1,'keeper ability');
      flight=null;difficulty='Legendary';awayClub='Aberdeen';activePlayer=6;
      moveBall(40,40);place(6,40,40);controlGrace=t+100000;
      const start=performance.now();
      for(let i=1;i<=300;i++){lastFrame=t+i*16-16;gameplayFrame(t+i*16)}
      const elapsed=performance.now()-start;
      check(players.every(p=>Number.isFinite(p.x+p.y))&&elapsed<5000,'performance');
      return {low,high,elapsed};
     }finally{window.requestAnimationFrame=raf}
    }""")
    print(result,flush=True)
    assert not errors,errors
    r("""show('home');homeClub='Arsenal Women';awayClub='Celtic';formation.value='4-4-2';show('lineup');renderLineup()""")
    assert r("""chooseNationalXI(homeClub).every((p,i)=>lineupGrid.textContent.includes(p.name)&&
      lineupGrid.textContent.includes(d5Slots()[i]+' · OVR '+p.rating))""")
    r("setupKits();startMatch();kickoffSide=null")
    assert r("""()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=()=>0;
      try{
       place(4,47,70);place(15,47,70);
       players[4].attributes={PHY:95};players[15].attributes={PHY:35};
       bodySeparationFrame();
       const d=i=>Math.hypot(players[i].x-47,players[i].y-70);
       if(d(15)<=d(4)||d(4)===0)return false;
       for(let i=0;i<5;i++){
        subToggle.click();
        const [out,bench]=subPanel.querySelectorAll('select');
        out.value=String(1+i);out.onchange();
        if(!bench.options.length||[...bench.options].some(o=>usedSubNumbers.has(Number(o.value))))return false;
        subPanel.querySelector('button').click();
       }
       subToggle.click();
       return nationalSubs===5&&subPanel.querySelector('button').disabled&&retiredAwards.length===5;
      }finally{window.requestAnimationFrame=raf}
    }""")
    assert not errors,errors
    print('Lineup cards, body separation and five-player substitution limit passed')
    r("show('home');startMatch();kickoffSide=null")
    assert r("""()=>{
     const raf=requestAnimationFrame,move=chase,review=reviewMatchIncident;
     try{
      window.requestAnimationFrame=()=>0;chase=()=>{};
      let goal=false;
      reviewMatchIncident=()=>{goal=true};
      const now=performance.now();
      for(let i=12;i<22;i++)place(i,65,40);
      players[11].x=100;players[11].y=50;
      moveBall(99.8,50);lastFrame=now-50;
      flight={kind:'shot',side:'home',x:80,y:50,targetY:50,elapsed:.99,duration:1,power:.4,goalRoll:1,goalChance:0,awardShooter:9};
      gameplayFrame(now);
      return goal&&awardRows[11].saves===0;
     }finally{window.requestAnimationFrame=raf;chase=move;reviewMatchIncident=review}
    }""")
    r("""show('home');window.dispatchEvent(new CustomEvent('of-street-result',{detail:{goals:3}}));
       press26('Play academy trial');kickoffSide=null;score=[1,0];seconds=matchDuration-1;tick();show('home')""")
    assert r("JSON.parse(localStorage.ofCircuit26).level===1")
    r("""const mode=circuit26.querySelector('select');mode.selectedIndex=2;mode.onchange();press26('Begin competition');
      for(let i=0;i<3;i++){
       press26('Play circuit fixture');kickoffSide=null;awardRows[9].goals=2;
       score=[2,0];seconds=matchDuration-1;tick();show('home');
      }""")
    assert r("""JSON.parse(localStorage.ofCircuit26).run.done&&awards26.textContent.includes('Player of the Tournament')""")
    assert not errors,errors
    print('Goal line, academy unlock and continental tournament winner passed')
    for w,h in [(390,844),(844,390),(1280,720)]:
        p.set_viewport_size({'width':w,'height':h})
        assert r("""()=>{
          const items=[...ofCategoryNav.querySelectorAll('[data-category]')];
          if(items.length!==6)return false;
          const boxes=items.map(b=>b.getBoundingClientRect());
          return boxes.every((a,i)=>a.width>0&&a.left>=0&&a.right<=innerWidth+1&&boxes.every((b,j)=>i===j||a.left>=b.right||b.left>=a.right||a.top>=b.bottom||b.top>=a.bottom));
        }"""),w
    print('Dashboard tile spacing passed')

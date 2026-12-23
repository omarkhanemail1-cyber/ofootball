"""Exercise timed touches, recovery and missed shots in a local match."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.goto('http://localhost:8081',wait_until='domcontentloaded')
    p.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    r=p.evaluate
    r("""ofWelcome.style.display='none';show('home');startMatch();
    kickoffSide=null;paused=false;training=true;restartMode=null;flight=null;
    activePlayer=9;possession='home';stamina=100;
    players.slice(11).forEach((_,j)=>place(j+11,90,20+j*5));
    place(9,45,50);moveBall(45,50);aim=[1,0];nextSkill=0;skillDirection=1""")
    distances=r("""()=>{
      const native=window.requestAnimationFrame;
      try{
        window.requestAnimationFrame=()=>0;
        place(9,10,50);moveBall(10,50);
        const samples=[];let x=10;
        heldMovement.add("arrowright");heldSprint=true;movementTime=100;
        for(let i=1;i<=150;i++){
          smoothMovement(100+i*1000/60);
          if(i%30===0){samples.push(players[9].x-x);x=players[9].x}
        }
        return samples;
      }finally{
        window.requestAnimationFrame=native;heldMovement.clear();heldSprint=false;vx=vy=0;
        place(9,45,50);moveBall(45,50);aim=[1,0];stamina=100;sprintSpeed(0,false);
      }
    }""")
    assert all(b>a for a,b in zip(distances,distances[1:])),distances
    print("Distance by half second",distances,flush=True)
    for roll in (False,True):
        result=r("""async ()=>{
          const player=players[9],x=player.x;
          performDay6Skill();
          const roll=player.skill?.roll,initial=player.x===x;
          await new Promise(done=>setTimeout(done,900));
          return [roll,initial,!player.skill,player.x>x+1,distanceToBall(player)<2.8];
        }""")
        assert result==[roll,True,True,True,True],result
    # Feed the move clock directly to test contact between rendered frames.
    assert r("""()=>{
      const native=window.requestAnimationFrame;
      let frame;
      try{
        window.requestAnimationFrame=fn=>{frame=fn};
        const p=players[9],x=p.x,y=p.y;
        heldSprint=true;nextSkill=0;performDay6Skill();
        if(!p.skill?.cut)return false;
        const {start,duration}=p.skill;
        frame(start+duration*.27);
        const fake=p.y-y;
        frame(start+duration);
        return !p.skill&&Math.abs(p.y-y)>3&&fake*(p.y-y)<0&&p.x>x+2;
      }finally{window.requestAnimationFrame=native;heldSprint=false;nextSkill=0}
    }""")
    assert r("""()=>{
      const p=players[9],energy=stamina;
      place(12,p.x+1.55,p.y+1.17);place(13,p.x+1.55,p.y-1.17);
      performDay6Skill();
      return !p.skill&&energy===stamina;
    }""")
    assert r("""()=>{
      const native=window.requestAnimationFrame;
      let frame;
      try{
        window.requestAnimationFrame=fn=>{frame=fn};
        const p=players[9];
        place(12,92,65);place(13,91,59);
        nextSkill=0;performDay6Skill();
        const {start,duration,side}=p.skill;
        frame(start+duration*.18);
        place(12,p.x+1.1,p.y+side*.93);
        frame(start+duration*.68);
        return !p.skill&&possession==='away'&&awayCarrier===12;
      }finally{window.requestAnimationFrame=native}
    }""")
    assert r("""()=>{
      moveBall(97,65);
      flight={kind:'shot',side:'home',awardShooter:9,x:97,y:65,targetY:66,elapsed:.5,duration:.5};
      const raf=window.requestAnimationFrame;
      try{window.requestAnimationFrame=()=>0;gameplayFrame(performance.now())}
      finally{window.requestAnimationFrame=raf}
      if(restartMode!=='keeper')return false;
      const cast=players.filter(p=>p.missAt);
      return cast.length===2&&cast.includes(players[9])&&cast.every(p=>p.team==='home');
    }""")
    assert not errors,errors
    browser.close()

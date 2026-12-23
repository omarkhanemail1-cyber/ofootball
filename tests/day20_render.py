"""Inspect actual WebGL scene objects in a test-only browser context."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':740,'height':400})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    run=page.evaluate
    def wait(expr):
        page.wait_for_function(expr,timeout=20000)
        assert not errors,errors
    stadium=Path('src/stadium3d.js').read_text().replace('function frame(now){','''
      window.inspectGame={cardRef,samplePlay,fans,bannerTex,renderer,boy,camera,particles,zoomInput,nameTags,teamShelters,bowlMat,extension,scene,models,grass,nets,netBase,crowdToggle,audio:()=>crowdOn,
       draw(t){const orig=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;
         try{frame(t)}finally{window.requestAnimationFrame=orig}
       }};
      function frame(now){''')
    academy=Path('src/day3.js').read_text().replace('function render3(now){','''
      window.academyTest={step(){
       const raf=requestAnimationFrame;window.requestAnimationFrame=()=>0;
       try{frame(performance.now()+40)}finally{window.requestAnimationFrame=raf}
      },finish(){checkpoint=cones.length;held.clear();player.x=770;},gate(){
        const q=cones[0];player.x=q.x;player.y=q.y+45;
      },hit(){const q=cones[0];player.x=q.x;player.y=q.y;held.add('d')},
      aim:()=>[aimX,aimY],path:()=>shot,progress:()=>[checkpoint,elapsed,collisions],open,cones3,canvas,save,launch,phase:()=>phase,layout:()=>cones,
        cam,striker,trainingGoal,obstacle:()=>obstacleType,edit:()=>editing};
      function render3(now){''')
    page.route('**/stadium3d.js*',lambda r:r.fulfill(body=stadium,content_type='text/javascript'))
    page.route('**/day3.js*',lambda r:r.fulfill(body=academy,content_type='text/javascript'))
    page.goto('http://localhost:8081')
    wait('window.inspectGame && window.academyTest && window.ofDesigns')
    run("""ofWelcome.style.display='none';show('home');
      window.studio=[...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent.includes('Jersey and badge studio'));
      studio.open=true""")
    wait("studio.querySelector('select').options.length>10")
    run("""const inputs=studio.querySelectorAll('input');inputs[0].value='#123456';inputs[2].checked=true;inputs[3].value='VIS';
        studio.querySelector('button').click();ofBoot.value='#f608db';ofPitch.value='light';ofPitch.dispatchEvent(new Event('change'))""")
    assert run("window.ofDesigns.get('Barcelona').crest==='VIS' && kitPattern('Barcelona','home',palette('Barcelona','home')).includes('VIS')")
    assert run("inspectGame.scene.children.filter(o=>o.userData.flag).length===4 && inspectGame.nets.length===38")
    run("""const builder=[...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent.includes('Stadium builder'));
       builder.querySelector('input').value='#bb0066';builder.querySelector('select').selectedIndex=2;
       builder.querySelector('button').click()""")
    assert run("inspectGame.bowlMat.color.getHex()===0xbb0066 && inspectGame.extension.visible")
    assert run("inspectGame.audio()")
    assert run("""()=>{
      const {draw,models}=inspectGame;
      startMatch();kickoffSide=null;paused=false;restartMode=null;activePlayer=9;
      const start=performance.now(),original=players.slice(),angles=[];
      draw(start);
      for(let frame=1;frame<=24;frame++){
        const old=players.map(p=>[p.x,p.y]);
        movePlayer(.12,0);aiMove();draw(start+frame*20);
        players.forEach((p,i)=>{
          if(p!==original[i]||Math.hypot(p.x-old[i][0],p.y-old[i][1])>3)throw Error('position jump '+i);
          for(const leg of models[i].legs){
            const hip=leg.rotation.x,knee=leg.userData.knee.rotation.x;
            if(!(Math.abs(hip)<=1.5&&knee>=0&&knee<=1.6))throw Error('leg range '+i);
          }
        });
        angles.push(models[9].legs[0].rotation.x);
      }
      show('home');return Math.min(...angles)<0&&Math.max(...angles)>0;
    }""")
    run("inspectGame.crowdToggle.click()")
    wait("!inspectGame.audio()")
    run("inspectGame.crowdToggle.click()")
    wait("inspectGame.audio()")
    assert run("""() => {
      const {draw,models,grass,nets,netBase}=inspectGame;
      startMatch();
      const t=performance.now();draw(t);
      if(models[1].group.position.z>-36 || models[1].shirt.color.getHex()!==0x123456 ||
         models[1].bootMat.color.getHex()!==0xf608db || grass[0].color.getHex()!==0x559e4b)return false;
      kickoffSide=null;score=[1,0];draw(t+3000);draw(t+3060);
      const shook=nets.some((n,i)=>n.position.x!==netBase[i]);
      draw(t+4300);
      const settled=nets.every((n,i)=>n.position.x===netBase[i]);
      show('home');return shook&&settled;
    }""")
    assert run("""() => {
      const {camera,scene,particles,boy,draw,zoomInput,nameTags,teamShelters}=inspectGame;
      startMatch();kickoffSide=null;
      const t=performance.now()+5000;
      ofWeather.value='rain';ofStadium.value='night';ofStadium.dispatchEvent(new Event('change'));
      draw(t);
      if(!particles.visible||scene.background.getHex()!==0||Math.abs(scene.scale.x*105-132)>.001||teamShelters.length!==2)return false;
      ofWeather.value='clear';ofStadium.value='classic';ofStadium.dispatchEvent(new Event('change'));
      zoomInput.value=1;zoomInput.oninput();draw(t+60);const high=camera.position.y;
      zoomInput.value=40;zoomInput.oninput();moveBall(85,52);draw(t+120);
      if(camera.position.y>=high||camera.position.x<=0||particles.visible||!nameTags.some(n=>n.textContent.includes('#')))return false;
      const {fans,renderer,bannerTex,models}=inspectGame;
      const initial=bannerTex.version;
      restartMode='keeper';possession='away';draw(t+260);
      if(camera.position.x<models[11].x*pitchRatio||bannerTex.version<=initial)return false;
      ofQuality.value='low';ofQuality.onchange();ofQuality.dispatchEvent(new Event('change'));
      if(renderer.shadowMap.enabled)return false;
      ofQuality.value='normal';ofQuality.dispatchEvent(new Event('change'));
      if(!renderer.shadowMap.enabled)return false;
      const wasPaused=paused,wasKickoff=kickoffSide;
      paused=false;kickoffSide=null;
      ofQuality.value='auto';ofQuality.dispatchEvent(new Event('change'));
      for(let i=1;i<=92;i++)inspectGame.samplePlay(i*16);
      if(!renderer.shadowMap.enabled)return false;
      for(let i=1;i<=92;i++)inspectGame.samplePlay(1500+i*55);
      if(renderer.shadowMap.enabled||renderer.getPixelRatio()>1)return false;
      ofQuality.value='normal';ofQuality.dispatchEvent(new Event('change'));
      paused=wasPaused;kickoffSide=wasKickoff;
      restartMode='corner';draw(t+300);if(Math.abs(camera.position.y-3.6*pitchRatio)>.01)return false;
      startMatchPenalty({side:'away',victim:20});draw(t+330);if(Math.abs(camera.position.y-2.1*pitchRatio)>.01)return false;
      restartMode=null;startThrow('home',50,97);draw(restartSupply.startedAt+1);
      const visible=boy.visible;
      restartMode=null;score=[2,0];seconds=matchDuration;draw(t+450);
      const z=fans[0].g.position.z;draw(t+1450);
      const ran=fans[0].g.visible&&fans[0].g.position.z!==z;
      show('home');return visible&&ran;
    }""")
    assert run("""()=>{
      const {scene,models,camera,draw}=inspectGame;
      const objects=[];scene.traverse(o=>{if(o.geometry)objects.push(o)});
      const bars=objects.filter(o=>o.geometry.parameters?.depth===7.32&&o.position.y===2.44&&Math.abs(o.position.x)===52.5);
      const arcs=objects.filter(o=>o.geometry.parameters?.innerRadius===9.09&&o.geometry.parameters.outerRadius===9.21);
      if(bars.length!==2||arcs.length!==2)throw Error('goal geometry '+bars.length+' '+arcs.length);
      startMatch();kickoffSide=null;paused=false;const now=performance.now();
      const observe=[];
      for(const style of ['home','away']){
       setKit('away',style);draw(now+3000);
       observe.push(models[15].shirt.color.getHex());
      }
      if(observe[0]===observe[1])throw Error('kit did not change');
      restartMode='keeper';possession='home';draw(now+5000);
      if(camera.position.x>=models[0].x)throw Error('goal kick camera');
      restartMode=null;disciplineFoul({defender:14,forceRed:true,x:60,y:44});
      const at=players[14].dismissalExit.at;
      let heard=false;
      window.addEventListener('match-sound',e=>heard=e.detail==='whistle',{once:true});refereeWhistle();
      draw(at+100);if(!heard||!inspectGame.cardRef.visible)throw Error('card or whistle');
      draw(at+3800);if(inspectGame.cardRef.visible)throw Error('lingering card');const body=models[14].group,z=body.position.z;
      const leg=models[14].legs[0].rotation.x;
      draw(at+4900);if(body.position.z>=z||!body.visible||models[14].legs[0].rotation.x===leg)throw Error('walk off');
      draw(at+38000);if(body.visible)throw Error('tunnel');
      show('home');return true;
    }""")
    run("academyTest.open('dribble');academyTest.gate();academyTest.step()")
    wait("academyTest.progress()[0]===1 && academyTest.progress()[1]>0")
    wait("academyTest.cam.position.x<academyTest.striker.position.x && academyTest.trainingGoal.visible && academyTest.trainingGoal.children.length>20")
    run("academyTest.hit();academyTest.step()")
    wait("academyTest.progress()[2]>0")
    run("academyTest.finish();academyTest.step()")
    wait("ofDay3Practice.textContent.includes('Training complete')&&ofDay3Practice.textContent.includes('collisions · Score')")
    run("academyTest.open('dribble')")
    run("""const mode=[...ofDay3Practice.querySelectorAll('select')].find(s=>s.textContent.includes('Mannequins'));
      mode.selectedIndex=1;mode.onchange()""")
    wait("academyTest.obstacle()==='mannequins'&&academyTest.cones3.children.length>=35")
    page.get_by_text('Place / remove cones',exact=True).evaluate('b=>b.click()')
    wait("academyTest.edit()")
    run("""const c=academyTest.canvas,r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+40,clientY:r.top+40}))""")
    assert run("academyTest.layout().length===8")
    run("Math.random=()=>.5;academyTest.open('penalty');academyTest.launch(400,130,70,0)")
    wait("academyTest.phase()==='save'")
    run('academyTest.save(400)')
    wait("practiceScore.textContent.includes('Saves 1')")
    run("academyTest.open('penalty');document.activeElement.blur()")
    page.keyboard.press('ArrowLeft')
    page.keyboard.press('ArrowUp')
    assert run("academyTest.aim().join(',')==='380,115'")
    for direction in [1,-1]:
        result=page.evaluate("""dir=>{
          academyTest.open('penalty');
          const canvas=academyTest.canvas,r=canvas.getBoundingClientRect();
          const capture=canvas.setPointerCapture;
          try{
           canvas.setPointerCapture=()=>{};
           const event=(x,y)=>({pointerId:7,clientX:r.left+r.width*x,clientY:r.top+r.height*y,preventDefault(){}});
           canvas.onpointerdown(event(.5,.8));
           canvas.onpointermove(event(.5+dir*.12,.5));
           canvas.onpointermove(event(.5+dir*.08,.4));
           canvas.onpointerup(event(.5,.3));
           return Math.sign(academyTest.path().bend);
          }finally{canvas.setPointerCapture=capture}
        }""",direction)
        assert result==direction
    assert not errors,errors
    browser.close()

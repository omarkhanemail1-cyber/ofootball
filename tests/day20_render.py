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
      window.inspectGame={bowlMat,extension,scene,models,grass,nets,netBase,crowdToggle,audio:()=>crowdOn,
       draw(t){const orig=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;
         try{frame(t)}finally{window.requestAnimationFrame=orig}
       }};
      function frame(now){''')
    academy=Path('src/day3.js').read_text().replace('function render3(now){','''
      window.academyTest={open,cones3,canvas,save,launch,phase:()=>phase,layout:()=>cones,
        obstacle:()=>obstacleType,edit:()=>editing};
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
    assert run("!inspectGame.audio()")
    run("inspectGame.crowdToggle.click()")
    wait("inspectGame.audio()")
    run("inspectGame.crowdToggle.click()")
    wait("!inspectGame.audio()")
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
    assert not errors,errors
    browser.close()

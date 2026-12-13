"""Serve root on 8081. Run with Playwright Python and system Chromium."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':800,'height':600})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # Inspect the actual renderer's private scene only in this test.
    source = Path('src/stadium3d.js').read_text().replace('function frame(now){', '''
    window.inspectScene={ribbons,extension,models,applyAppearance,renderer,T,animateCrowd,crowdBody,
      intensity:()=>crowdIntensity};
    function frame(now){''')
    page.route('**/stadium3d.js*',lambda route: route.fulfill(body=source,content_type='application/javascript'))
    page.goto('http://localhost:8081')
    run = page.evaluate
    page.wait_for_function('window.inspectScene && typeof rewardForMatch==="function"',timeout=8000)
    assert run("""() => [...document.querySelectorAll('#ofCategoryNav [data-category]')].filter(b=>{
      b.click();
      const panels=[...document.querySelectorAll('#ofCategoryArea > div:not([hidden])')];
      return panels.length===1 && panels[0].textContent.trim().length>0 && b.ariaExpanded==='true';
    }).length""")==6
    assert run("""() => {
      const pen=document.querySelector('#ofPenaltyShootout'), slider=pen.querySelector('input');
      const click=t=>[...pen.querySelectorAll('button')].find(b=>b.textContent===t).click();
      const random=Math.random;
      try{
        Math.random=()=>.5;
        return [10,72].every((power,i)=>{
          click('Start shootout');slider.value=power;slider.oninput();click('Left');
          return pen.textContent.includes('You '+i+' –') && pen.textContent.includes(power+'%');
        });
      }finally{Math.random=random;}
    }""")
    assert run("""() => [...new Set([...Object.values(LEAGUES).flat(),...Object.keys(ofNationalColors)])].every(c=>{
      const away=palette(c,'away');
      return away.length>=2 && away.every(v=>CSS.supports('color',v)) &&
        (!ofNationalColors[c] || clubKitDetails[c]?.away || away[0]==='#'+ofNationalColors[c][2]);
    })""")
    assert run("""() => {
      const panel=[...document.querySelectorAll('details')].find(d=>d.firstElementChild?.textContent==='Transfer price guide');
      const select=panel.querySelector('select');
      return [90,91,92,93,94].every(n=>{
        select.value=n;select.dispatchEvent(new Event('change'));
        return panel.querySelector('[aria-live]').textContent.replace(/[^0-9]/g,'')==='5000000300000';
      });
    }""")
    run("""homeClub='Arsenal';renderLineup();
        [...lineupGrid.querySelectorAll('button')].find(b=>b.textContent==='Save club and starting XI').click()""")
    xi=run("chooseNationalXI(homeClub).map(p=>p.number)")
    assert len(set(xi))==11
    run("""startMatch();for(const goals of [[1,0],[0,0],[0,1]]){
      resetMatch();kickoffSide=null;score=goals;seconds=matchDuration-1;tick();tick();
    }""")
    assert run('day16Records.coins')==700
    page.reload()
    assert run('day16Records.coins===700 && homeClub==="Arsenal"')
    assert run('chooseNationalXI(homeClub).map(p=>p.number)')==xi
    page.wait_for_function('window.inspectScene')
    assert run("""() => {
      const {animateCrowd,crowdBody,intensity}=inspectScene;
      possession="home";ballPos.x=50;animateCrowd(10000);
      const before=crowdBody.instanceMatrix.array.slice(),quiet=intensity();
      ballPos.x=95;animateCrowd(10200);
      return intensity()>quiet && before.some((v,i)=>v!==crowdBody.instanceMatrix.array[i]);
    }""")
    assert run("""() => {
      const {ribbons,extension}=inspectScene;
      return [2,1,0].every(level=>{
        stadiumUpgrade.selectedIndex=level;
        stadiumUpgrade.onchange();
        return ribbons.children.length===6 && ribbons.visible===(level>0) && extension.visible===(level===2);
      });
    }""")
    # Render each hairstyle on a real match model in a separate portrait scene.
    import base64
    portrait=run("""() => {
      const {T,models,renderer,applyAppearance}=inspectScene;
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.25,1.25,.38,-.38,.1,20);
      camera.position.set(0,2.3,3);camera.lookAt(0,1.88,0);
      scene.background=new T.Color(0x99bacc);
      scene.add(new T.AmbientLight(0xffffff,1.5));
      const light=new T.DirectionalLight(0xffffff,3);
      light.position.set(1,4,3);scene.add(light);
      const styles=new Set();
      for(let i=0;i<4;i++){
        const m=models[i];
        applyAppearance(m,'Test'+i,'Test',i);
        const visible=Object.keys(m.hairParts).filter(k=>m.hairParts[k].visible);
        if(visible.length!==1)throw Error('Overlapping styles');
        styles.add(visible[0]);
        m.group.position.set((i-1.5)*.6,0,0);m.group.scale.setScalar(1);
        scene.add(m.group);
      }
      if(styles.size!==4)throw Error('Missing hairstyle');
      renderer.setSize(640,194);renderer.render(scene,camera);
      return renderer.domElement.toDataURL().split(',')[1];
    }""")
    Path('/tmp/hairstyles.png').write_bytes(base64.b64decode(portrait))
    assert not errors,errors
    browser.close()

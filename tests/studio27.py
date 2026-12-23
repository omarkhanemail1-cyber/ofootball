from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page()
    errors=[]
    p.on('pageerror',lambda err:errors.append(err.stack))
    p.set_default_timeout(8000)
    p.goto('http://localhost:8081/')
    r=p.evaluate
    p.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    r("""arrival.remove();document.body.classList.remove('arriving');ofSkip.click();show('home');
    window.hit=(text,root=document)=>[...root.querySelectorAll('button')].find(b=>b.textContent===text).click();void 0""")
    for label in ['Passing triangles','Preview entrance','Generate ticket','Compare','Generate report','Check latest result','Draw challenge','Show greatest wins','Preview certificate']:
        assert r("""label=>{const btn=[...document.querySelectorAll('details button')].find(b=>b.textContent===label);
        const d=btn.closest('details'),before=d.textContent;btn.click();return before!==d.textContent}""",label),label
    assert r("""()=>{const find=t=>[...document.querySelectorAll('summary')].find(s=>s.textContent===t).parentElement;
    const m=find('Manager profile').querySelector('select');m.selectedIndex=1;m.onchange();
    const board=find('Tactical board (formation preview)'),before=board.innerHTML,f=board.querySelector('select');
    f.selectedIndex=1;f.onchange();return before!==board.innerHTML&&localStorage.ofManager===m.value&&!!find('Club of the day').querySelector('p').textContent}""")
    for w,h in [(390,844),(1024,768)]:
        p.set_viewport_size({'width':w,'height':h})
        r("hit('AI Coach');hit('⚽ Shooting',centrePanel)")
        assert r("centrePanel.open&&centrePanel.scrollWidth<=centrePanel.clientWidth+1&&centrePanel.getBoundingClientRect().bottom<=innerHeight")
        r('centrePanel.close()')
    def mode(name):
        r("centrePanel.close();hit('Football studio');hit('"+name+"',centrePanel)")
    mode('Referee mode')
    r("hit('VAR · Inspect incident',centrePanel)")
    assert 'genuine attempt' in p.inner_text('#centrePanel')
    r("centrePanel.querySelectorAll('select').forEach(s=>s.selectedIndex=1);hit('Give decision',centrePanel)")
    assert 'Correct.' in p.inner_text('#centrePanel')
    mode('One player · One life')
    r("for(let i=0;i<20;i++)hit('Train hard',centrePanel)")
    assert 'Start another career' in p.inner_text('#centrePanel')
    mode('Football laboratory')
    assert r("""()=>{const o=centrePanel.querySelector('output'),before=o.value;
    for(const c of centrePanel.querySelectorAll('input')){c.value=c.max;c.oninput()}
    return o.value!==before}""")
    mode('Classic fixtures')
    p.locator('#centrePanel select').first.select_option(index=1)
    p.locator('#centrePanel select').last.select_option(index=1)
    mode('Club rivalries')
    r("hit('Save rivalry',centrePanel)")
    assert 'Remove' in p.inner_text('#centrePanel')
    mode('Free kick training')
    p.locator('#centrePanel select').select_option(label='Legendary')
    r("hit('Edit defenders',centrePanel)")
    canvas=p.locator('#centrePanel canvas')
    canvas.click(position={'x':75,'y':canvas.bounding_box()['height']/2})
    assert '5 defenders' in p.inner_text('#centrePanel')
    r("hit('Reset wall',centrePanel);hit('Shoot',centrePanel)")
    p.wait_for_function("centrePanel.textContent.includes('1 attempts')")
    r("""centrePanel.close();document.querySelector('#universe input').value='Atala';hit('Create country',universe)""")
    mode('National team editor')
    r("""const ed=centrePanel.querySelector('section');
    centrePanel.querySelectorAll('select')[1].selectedIndex=2;
    centrePanel.querySelector('input[type=color]').value='#166777';
    centrePanel.querySelector('input[aria-label^=Player]').value='Lio';
    hit('Play anthem',centrePanel);hit('Save team',centrePanel)""")
    assert r("JSON.parse(localStorage.ofNationalDesigns).Atala.pattern==='Diagonal'&&officialClubRows.Atala.includes('Lio')&&ofNationalColors.Atala[0]==='166777'")
    assert r("""()=>{centrePanel.close();[ofKeyUp,ofKeyLeft,ofKeyDown,ofKeyRight].forEach((n,i)=>n.value='tfgh'[i]);ofApplyKeys.click();return keys.t&&keys.f&&keys.g&&!!keys.h}""")
    r("ofCupEntry.click()")
    assert r("cupContent.querySelectorAll('select')[0].options.length===48")
    assert r("""[...cupContent.querySelector("select").options].every(({value:t})=>nationalSquad(t).length>=11&&ofNationalColors[t]?.length===4&&["home","away"].every(k=>palette(t,k).every(c=>/^#[\\da-f]{6}$/i.test(c))))""")
    r("hit('Swap countries',cupContent);hit('Mexico',cupContent)")
    for i in range(8):
        r("""[...cupContent.querySelectorAll('button')].find(b=>b.textContent.startsWith('Choose lineup')).click();
        seconds=matchDuration;score=[4,0];hit('Finish match / view tournament')""")
        if i==2:assert 'Third-place ranking' in r("cupContent.textContent")
    assert 'WORLD CUP CHAMPIONS' in r('cupContent.textContent')
    r("hit('New tournament',cupContent);hit('Mexico',cupContent)")
    for i in range(4):
        r("""[...cupContent.querySelectorAll('button')].find(b=>b.textContent.startsWith('Choose lineup')).click();
        seconds=matchDuration;score="""+('[4,0]' if i<3 else '[1,1]')+""";
        var savedRandom=Math.random;try{Math.random=()=>.5;hit('Finish match / view tournament')}finally{Math.random=savedRandom}""")
    assert 'penalties 5 – 6' in r("cupContent.textContent")
    r("hit('CHAMPIONS LEAGUE');hit('Barcelona',championsCup)")
    for i in range(12):
        r("hit('Choose kits and lineup',championsCup);seconds=matchDuration;score=[6,0];hit('Record Champions League result')")
    p.wait_for_function("centrePanel.open&&centrePanel.querySelector('img')?.naturalWidth>0")
    assert not errors,errors
    print('Studio and tournament checks passed')
    b.close()

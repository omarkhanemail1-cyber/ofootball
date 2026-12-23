"""Coverage for the four catch-up days. No accounts or remote writes."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(ignore_https_errors='--proxy' in sys.argv)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081')
    run=page.evaluate
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    run("ofWelcome.style.display='none';show('home')")
    assert not errors,errors
    issues=run("""()=>{
      const all=Object.values(groups26).flat(),bad=[];
      if(new Set(all).size!==110)bad.push('count');
      for(const club of all){
        const pool=nationalSquad(club),r=roster22[club];
        if(!Object.values(LEAGUES).flat().includes(club)||pool.length!==r.players.length||new Set(pool.map(p=>p.number)).size!==pool.length||
           new Set(r.kit).size!==2||pool.some(p=>!p.name||!p.rating||!p.attributes))bad.push(club);
        for(const f of ['4-3-3','4-4-2']){
          formation.value=f;
          const xi=chooseNationalXI(club);
          if(xi.length!==11||new Set(xi.map(p=>p.number)).size!==11||xi[0].position!=='GK')bad.push([club,f]);
        }
      }
      return bad;
    }""")
    assert not issues,issues
    print('110 rosters and 220 starting lineups passed',flush=True)
    assert run("""()=>{
      heldSprint=true;stamina=100;
      const speeds=Array.from({length:102},()=>sprintSpeed(.05,true));
      heldSprint=false;
      return speeds.slice(1,50).every((s,i)=>s>speeds[i])&&speeds[59]===30&&speeds.slice(60,100).every(s=>s===17)&&speeds[100]===speeds[0];
    }""")
    run("""window.btn26=t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t).click();
    window.finish26=(h,a)=>{kickoffSide=null;score=[h,a];awardRows[9].goals=h;seconds=matchDuration-1;tick();show('home')};
    window.read26=()=>JSON.parse(localStorage.ofCircuit26);
    btn26('Begin competition');btn26('Play circuit fixture')""")
    assert run("homeClub.endsWith(' Women')&&nationalXI.home.length===11")
    run('finish26(2,0)')
    assert not errors,errors
    assert run("read26().run.results.length===7")
    run("""btn26('We’ll press higher.');btn26('Division Rivals');finish26(1,0);
    btn26('One Player One Life');finish26(1,0);btn26('One Player One Life');finish26(0,1);
    btn26('Play circuit fixture');finish26(2,1)""")
    assert not errors,errors
    assert run("read26().life===0&&read26().best===1&&read26().medals.length===3&&read26().points===3")
    run("btn26('Replay awards ceremony')")
    assert run("awards26.textContent.includes('🥇')&&read26().lastHero.name&&!read26().hero")
    page.reload()
    assert run("document.querySelector('#awards26').textContent.includes('Golden Boot')")
    run("""ofWelcome.style.display='none';show('home');
    const kind26=document.querySelector('[aria-label="Team type"]');kind26.value='club';kind26.onchange();
    document.querySelector('[placeholder="Fictional club name"]').value='Test Club';
    [...document.querySelectorAll('button')].find(b=>b.textContent==='Create club').click()""")
    assert run("nationalSquad('Test Club').length===18&&LEAGUES['Custom clubs'].includes('Test Club')")
    assert not errors,errors
    print('Season, survival, rivals, awards, persistence and custom club passed')
    run("""window.hit26=t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t).click();
    hit26('Play seasonal event')""")
    run("""kickoffSide=null;score=[3,0];seconds=matchDuration-1;tick();show('home');
      chem26.open=true;chem26.ontoggle();
      family26.querySelector('select').selectedIndex=1;hit26('Save family settings')""")
    assert run("chem26.textContent.includes('20%')&&awards26.textContent.includes('showcase')")
    page.reload()
    assert run("document.body.textContent.includes('Guest only · change account access')&&!document.getElementById('ofCloudLogin')")
    assert not errors,errors
    print('Seasonal trophy, chemistry and guest-only mode passed')

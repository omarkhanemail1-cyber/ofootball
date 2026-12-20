"""Check tournament entries and both formations against the published snapshot."""
from shutil import which
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(ignore_https_errors=True)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081/')
    p.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    result=p.evaluate("""()=>{
      const issues=[],available=Object.values(LEAGUES).flat();
      let count=0,players=0;
      for(const rows of Object.values(squadSnapshots))for(const [team,row] of Object.entries(rows)){
        const pool=nationalSquad(team);
        count++; players+=pool.length;
        if(!available.includes(team))issues.push([team,'missing']);
        if(pool.length!==row.players.length||pool.some((p,i)=>p.number+' '+p.position+' '+p.name!==row.players[i]||
          !Number.isFinite(p.rating)||!p.attributes))issues.push([team,'snapshot']);
        for(const type of ['home','away']){
          const kit=palette(team,type);
          if(new Set(kit).size!==2||!kit.every(c=>CSS.supports('color',c)))issues.push([team,type]);
        }
        for(const f of ['4-3-3','4-4-2']){
          formation.value=f;
          const xi=chooseNationalXI(team);
          if(xi.length!==11||xi[0].position!=='GK'||new Set(xi.map(p=>p.number)).size!==11)issues.push([team,f]);
        }
      }
      ofCupEntry.click();
      const availableTeams=[...cupContent.querySelector('select').options].map(o=>o.value);
      if(availableTeams.length!==48||availableTeams.some(t=>!squadSnapshots['fifa.world'][t]))issues.push('Tournament selection');
      return {count,players,issues};
    }""")
    print(result,flush=True)
    assert result['count']==102 and not result['issues'] and not errors,errors
    browser.close()

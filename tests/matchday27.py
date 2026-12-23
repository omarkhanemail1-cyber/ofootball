"""Exercise the real audio pipeline and game settings against a local or deployed game."""
import shutil,sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(ignore_https_errors=True)
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda err:errors.append(err.stack))
    p.add_init_script("""window.sounds=[];
    for(const proto of [AudioBufferSourceNode.prototype,OscillatorNode.prototype]){
      const start=proto.start;
      proto.start=function(...args){
        const result=start.apply(this,args);
        sounds.push([this.context.state,this.buffer?.duration||0,this.buffer?.getChannelData(0).some(x=>Math.abs(x)>.001)]);
        return result;
      }
    }""")
    p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081/')
    r=p.evaluate
    p.locator('.arrivalBrand').click()
    p.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    r("arrival.remove();document.body.classList.remove('arriving');ofSkip.click();show('preparedKickoff');gameSettings.click()")
    p.locator('.gamePref select').first.select_option('snow')
    assert r("ofWeather.value==='snow'")
    p.get_by_text('Test whistle',exact=True).click()
    p.wait_for_function("sounds.some(([s,d])=>s==='running'&&!d)")
    r("centrePanel.close();startMatch();bigGoal('home',9,false)")
    p.wait_for_function("sounds.some(([s,d,a])=>s==='running'&&a&&d!==Math.fround(3.2)&&d!==3.2&&d!==2.2&&d>0)")
    print(r("sounds"),errors,flush=True)
    assert r("sounds.some(([,d])=>d===3.2)&&sounds.some(([,d])=>d===2.2)")
    for x,dx in [(99.6,1),(.4,-1)]:
        end=r("""([x,dx])=>{
          resetMatch();kickoffSide=null;paused=false;restartMode=null;flight=null;
          activePlayer=9;possession='home';
          players.forEach((p,i)=>{if(i!==9)place(i,50,15+i)});
          players[9].x=x;players[9].y=50;moveBall(x,50);
          movePlayer(dx,0);return players[9].x
        }""",[x,dx])
        assert end>100 if dx>0 else end<0,end
    r("""resetMatch();score=[2,0];
      const result=()=>dispatchEvent(new CustomEvent('of-result',{detail:{home:homeClub,away:awayClub,homeGoals:2,awayGoals:0}}));
      result();const initial=JSON.parse(localStorage.ofLocalMatchHistory27);
      initial.history=Array.from({length:50},(_,i)=>'Fixture '+i);initial.total=50;localStorage.ofLocalMatchHistory27=JSON.stringify(initial)""")
    p.reload()
    r("""score=[2,0];dispatchEvent(new CustomEvent('of-result',{detail:{home:homeClub,away:awayClub,homeGoals:2,awayGoals:0}}))""")
    assert r("""()=>{const data=JSON.parse(localStorage.ofLocalMatchHistory27);
      return data.total===51&&data.history.length===50&&data.history[0]==='Fixture 1'&&data.wins===2}""")
    assert not errors,errors
    browser.close()

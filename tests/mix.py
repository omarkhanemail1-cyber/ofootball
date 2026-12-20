"""Exercise live audio routing and persistence in a disposable browser profile."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(ignore_https_errors=True)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.set_default_timeout(12000)
    p.add_init_script("""window.outputs=[];window.crowds=0;
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dst,...args){
      if(dst===this.context.destination&&this.gain)outputs.push(this);
      return connect.call(this,dst,...args);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.loop){window.stadium=this.context;crowds++;this.addEventListener('ended',()=>crowds--)}
      return start.apply(this,args);
    }""")
    p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8081/')
    r=p.evaluate
    p.click('#localPlay')
    p.get_by_text('Switch 3D / classic',exact=True).first.evaluate('b=>b.click()')
    r("arrival.remove();document.body.classList.remove('arriving');ofSkip.click();show('preparedKickoff');gameSettings.click()")
    for name,amount in [('Commentary',63),('Crowd',27),('Effects',41)]:
        p.get_by_label(name+' volume',exact=True).fill(str(amount))
    p.get_by_text('Test whistle',exact=True).click()
    p.get_by_text('Test commentary',exact=True).click()
    p.wait_for_function('outputs.some(n=>Math.round(n.gain.value*100)===63)')
    r('centrePanel.close();startMatch();paused=false')
    p.wait_for_function('crowds===1')
    levels='outputs.filter(n=>n.context===stadium).map(n=>Math.round(n.gain.value*100)).sort((a,b)=>a-b)'
    assert r(levels)==[27,41,63],r(levels)
    r('gameSettings.click()')
    p.get_by_text('Mute match effects',exact=True).click()
    assert r(levels)==[0,0,63]
    p.wait_for_function('crowds===0')
    p.get_by_text('Enable match effects',exact=True).click()
    r('centrePanel.close();paused=false')
    p.wait_for_function('crowds===1')
    r("show('home')")
    p.wait_for_function('crowds===0')
    p.reload()
    assert r("localStorage['volume.Crowd']==='27'&&localStorage['volume.Commentary']==='63'&&localStorage['volume.Effects']==='41'")
    assert not errors,errors
    print('Audio mix passed')
    browser.close()

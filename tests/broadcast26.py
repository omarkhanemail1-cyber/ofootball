from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(has_touch=True,is_mobile=True,viewport={'width':844,'height':390})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto('http://localhost:8081')
    page.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    r=page.evaluate
    r("""arrival.remove();document.body.classList.remove('arriving');ofWelcome.style.display='none';show('home');
    const audio26=sound26.querySelectorAll('select');
    for(const s of audio26){s.selectedIndex=s.options.length-1;s.onchange()}
    broadcast26.querySelectorAll('select')[2].selectedIndex=1;
    broadcast26.querySelector('button').click();kickoffAt=0;
    say('Great pass');""")
    page.wait_for_function('!kickoffSide&&autoPlaying&&!dual26.hidden')
    page.wait_for_timeout(300)
    assert not errors,errors
    assert r("""dual26.getContext('2d').getImageData(10,10,1,1).data[3]===255&&
        match.textContent.includes('Sam ·')&&ofDerby.textContent==='EL CLÁSICO'""")
    page.keyboard.press('w')
    page.wait_for_function('dual26.hidden&&!autoPlaying')
    r("""score=[1,0];seconds=matchDuration-1;tick()""")
    assert r("day16Records.played===0")
    r("""startMatch();kickoffSide=null;ofWeather.value='rain';ofWeather.onchange();
       const light26=document.querySelector('[aria-label="Pitch lighting"]');
       light26.value='Night';light26.dispatchEvent(new Event('change'))""")
    assert r("field.classList.contains('of-night')&&match.dataset.weather==='rain'")
    r("ofWeather.value='snow';ofWeather.onchange()")
    assert r("match.dataset.weather==='snow'")
    for w,h in [(844,390),(740,360),(1024,768)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(180)
        boxes=r("""()=>{
          const rect=n=>{const {left,top,right,bottom,width,height}=n.getBoundingClientRect();return [left+width/2,top+height/2,width,height]};
          return [field,ofStick,ofRadar,ofSkill22,...ofTouchActions.children].map(rect)
        }""")
        (x,y,width,height),stick,radar,skill,pas,thru,shot,sprint=boxes
        assert stick[0]<x and stick[1]>y and abs(radar[0]-x)<3 and radar[1]>y,boxes
        assert x<skill[0]<pas[0]<sprint[0] and pas[1]>thru[1] and shot[1]<sprint[1],boxes
        assert all(x-width/2<=a<=x+width/2 and y-height/2<=b<=y+height/2 for a,b,*_ in boxes),boxes
    r("possession='away';window.attempt26=false;beginChallenge=()=>attempt26=true;match.setAttribute('class',match.className)")
    page.wait_for_function("ofTouchActions.textContent.includes('Tackle')")
    page.locator('#ofTouchActions button:visible').filter(has_text='Tackle').first.tap(timeout=6000)
    assert r("attempt26")
    assert not errors,errors
    print('Exhibition, sound controls, derby, weather, touch tackle and three layouts passed')
    r("""show('home');broadcast26.querySelectorAll('button')[1].click();kickoffSide=null;
       activePlayer=6;possession='home';place(6,45,50);moveBall(45,50);place(8,58,40)""")
    page.keyboard.down('ArrowRight')
    page.wait_for_function('players[8].x>59&&!heldMovement.has("arrowright")')
    page.keyboard.up('ArrowRight')
    r('place(6,45,50);moveBall(45,50);possession="home";activePlayer=6;flight=null')
    page.keyboard.press('/')
    assert r('flight?.to===8')
    assert not errors,errors
    print('Local second runner and call for pass passed')
    r("""window.choir26=0;const make26=AudioContext.prototype.createBiquadFilter;
       AudioContext.prototype.createBiquadFilter=function(){choir26++;return make26.call(this)};
       score=[1,0];window.dispatchEvent(new CustomEvent('of-substitution',{detail:{off:7,on:15,slot:4,side:0}}))""")
    page.wait_for_function('choir26>=12')
    assert r("bench26.textContent.includes('ON  15')&&!bench26.hidden")
    page.wait_for_timeout(300)
    first=r("bench26.querySelector('canvas').toDataURL()")
    page.wait_for_timeout(800)
    assert first!=r("bench26.querySelector('canvas').toDataURL()")
    page.wait_for_function("bench26.hidden")
    assert not errors,errors
    print('Goal chant, animated handover and dismissal passed')

"""Reproducible on-target shot matrix, excluding defender blocks and penalties."""
from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page()
    p.goto('http://localhost:8081')
    p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    p.evaluate("ofWelcome.style.display='none';startMatch();kickoffSide=null")
    results=p.evaluate("""()=>{
     const raf=requestAnimationFrame,review=reviewMatchIncident,rand=Math.random;
     try{
      window.requestAnimationFrame=()=>0;
      reviewMatchIncident=()=>{flight=null};
      for(let i=12;i<22;i++)place(i,20,15);
      let now=performance.now(),rows=[];
      for(const ability of [60,80,95]){
       players[11].attributes={DIV:ability,HAN:ability,REF:ability};
       for(const distance of [9,18,30]){
        let saved=0,total=0;
        for(const targetY of [46,48,50,52,54])for(const angle of [-9,0,9])for(const power of [.35,.9])for(let sample=0;sample<20;sample++){
         Math.random=()=>(sample+.5)/20;
         activePlayer=9;possession='home';restartMode=null;paused=false;
         const x=100-distance,y=50+angle;
         moveBall(x,y);place(11,95,50);
         const f=flight={kind:'shot',side:'home',x,y,targetY,elapsed:0,duration:distance/(23+power*13),
          power,awardShooter:9,arc:power*.8};
         const before=awardRows[11].saves;
         for(let frame=0;frame<50&&flight===f;frame++){lastFrame=now;now+=40;gameplayFrame(now)}
         if(flight===f)throw Error('unresolved shot');
         saved+=awardRows[11].saves-before;total++;
        }
        rows.push([ability,distance,saved,total]);
       }
      }
      return rows;
     }finally{Math.random=rand;window.requestAnimationFrame=raf;reviewMatchIncident=review}
    }""")
    print(results)
    assert all(0<s<t for _,_,s,t in results)
    for i in [0,1,2]:
        assert results[i][2]<results[i+3][2]<results[i+6][2]
        assert results[i*3][2]<results[i*3+2][2]

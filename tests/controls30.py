from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=which('chromium'))
 p=b.new_page()
 p.goto('http://localhost:8081')
 r=p.evaluate
 r("""arrival.remove();document.body.classList.remove('arriving');ofWelcome.hidden=true;
 [...document.querySelectorAll('button')].find(b=>b.textContent==='Switch 3D / classic').click();
 const duration=document.querySelector('select[onchange*="setMatchDuration"]');
 for(const choice of duration.options){
  duration.value=choice.value;duration.onchange();
  if(matchDuration!==+choice.value)throw Error('match duration');
 }
 for(const choice of ofDifficulty.options){
  ofDifficulty.value=choice.value;ofDifficulty.onchange();
  if(difficulty!==choice.value)throw Error('difficulty');
 }
 startMatch();stamina=56;heldSprint=false;paused=false;kickoffSide=null;tick();
 if(stamina<=56)throw Error('recovery');
 const old=requestAnimationFrame;
 try{
  window.requestAnimationFrame=()=>0;
  const now=performance.now();place(8,38,50);place(9,62,50);moveBall(38,50);
  for(let j=11;j<22;j++)place(j,80,8+j);
  flight={kind:'pass',side:'home',from:8,to:9,x:38,y:50,tx:62,ty:50,elapsed:0,duration:1,targeted:true};
  for(let i=1;i<=4;i++){
   lastFrame=now+i*35-35;const x=ballPos.x;gameplayFrame(now+i*35);
   if(!(ballPos.x>x&&ballPos.x<x+5))throw Error('pass path '+ballPos.x);
  }
  flight={kind:'shot',side:'home',x:ballPos.x,y:50,targetY:50,elapsed:0,duration:.9,power:.7,arc:1.4,awardShooter:9};
  lastFrame=now-40;const x=ballPos.x;gameplayFrame(now);
  if(!(flight.height>0&&ballPos.x>x&&ballPos.x<95))throw Error('flight');
 }finally{window.requestAnimationFrame=old}
 show('home')""")
 print('Duration, difficulty, stamina and pass/shot trajectories passed')
 assert r("""async()=>{
 const {watchController}=await import('./src/input/controller.mjs');
 const raf=requestAnimationFrame;
 try{
  let cancelled=false,events=[];
  window.requestAnimationFrame=()=>0;
  document.hasFocus=()=>true;
  navigator.getGamepads=()=>[{index:4,mapping:'standard',connected:true,buttons:[{pressed:true}],axes:[1,0]}];
  for(const k of ['keyup','keydown'])document.addEventListener(k,e=>events.push(k+e.key));
  watchController(()=>({active:true,paused:false,defending:false,cancel:()=>cancelled=true}));
  window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:{index:4}}));
  return cancelled&&['keydownj','keyupj','keydownArrowRight','keyupArrowRight'].every(k=>events.includes(k))
 }finally{window.requestAnimationFrame=raf}
}""")
 print('Gamepad release and cancellation passed')
 b.close()

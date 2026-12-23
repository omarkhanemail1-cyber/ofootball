// Five attempts per session. Pointer coordinates are scaled to pitch units.
export function drills({box,button,add,dialog}){
 const modes=['Goalkeeper','Passing','Shooting','Juggling'];
 const mode=add(box,'select'),level=add(box,'select');
 mode.setAttribute('aria-label','Practice drill');level.setAttribute('aria-label','Practice difficulty');
 for(const value of modes)mode.add(new Option(value));
 for(const value of ['Easy','Normal','Hard'])level.add(new Option(value));
 const tip=add(box,'p');
 const pitch=add(box,'canvas');pitch.width=800;pitch.height=400;
 pitch.tabIndex=0;pitch.setAttribute('aria-label','Practice pitch');
 pitch.style.cssText='display:block;width:100%;max-height:50dvh;touch-action:none';
 const c=pitch.getContext('2d');
 const status=add(box,'output');status.setAttribute('role','status');
 const start=button(box,'Start drill',reset);
 const zones=[160,400,640];
 const keys=['ArrowLeft','ArrowUp','ArrowRight'];
 const labels=['Left','Centre','Right'];
 const pad=add(box,'div');
 const buttons=labels.map((name,i)=>button(pad,name,()=>act(i)));
 let running=false,phase='ready',time=0,attempts=0,points=0,target=0,action=-1,
  last=0,velocity=0,height=0,best=0,streak=0,keeper=400;
 function describe(){
  running=false;
  tip.textContent=[
   'Move your gloves to the incoming ball. Use the arrows or tap a third of the goal.',
   'Pass to the teammate inside the yellow ring before the defender reaches them.',
   'Aim away from the keeper. Tap a lane or use Left, Up or Right.',
   'Tap or press Space as the ball enters the gold band. Keep it up for five touches.'
  ][mode.selectedIndex];
  start.textContent='Start drill';status.textContent='';phase='ready';time=height=0;keeper=400;
  buttons.forEach((b,i)=>{b.hidden=mode.selectedIndex===3&&i!==1;b.textContent=mode.selectedIndex===3?'Kick':labels[i]});
 }
 function next(){
  target=Math.floor(Math.random()*3);time=0;phase='play';action=-1;keeper=400;
  height=275;velocity=0;
 }
 function reset(){
  attempts=points=best=streak=0;running=true;next();start.textContent='Restart drill';pitch.focus();
  status.textContent='Attempt 1 of 5';
 }
 function settle(hit){
  if(!running||phase==='result')return;
  attempts++;points+=Number(hit);streak=hit?streak+1:0;best=Math.max(best,streak);
  phase='result';time=0;
  const unit=['Saves','Passes','Goals','Touches'][mode.selectedIndex];
  status.textContent=(hit?'Well played! ':'Try again. ')+unit+' '+points+' / '+attempts;
  if(attempts===5){
   running=false;start.textContent='Play again';
   status.textContent='Complete · '+unit+' '+points+' / 5'+(mode.selectedIndex===3?' · Best streak '+best:'');
  }
 }
 function act(i){
  if(!running||phase!=='play')return;
  if(mode.selectedIndex===3){
   if(Math.abs(height-68)<band()&&velocity<0){
    points++;attempts++;best=Math.max(best,++streak);velocity=630;
    status.textContent='Touches '+points+' / '+attempts;
    if(attempts===5){running=false;status.textContent='Complete · Touches '+points+' / 5 · Best streak '+best;start.textContent='Play again'}
   }
   return;
  }
  action=i;
  if(mode.selectedIndex!==0){phase='flight';time=0}
 }
 function band(){return [42,32,23][level.selectedIndex]}
 pitch.onpointerdown=e=>{
  const rect=pitch.getBoundingClientRect();
  act(Math.min(2,Math.max(0,Math.floor(3*(e.clientX-rect.left)/rect.width))));
 };
 pitch.onkeydown=e=>{
  const i=keys.indexOf(e.key);
  if(i<0&&e.code!=='Space')return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)act(i<0?1:i);
 };
 function dot(x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
 }
 function frame(now){
  if(!pitch.isConnected||!dialog.open)return;
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const type=mode.selectedIndex,duration=[1.75,1.25,.95][level.selectedIndex];
  if(running&&!document.hidden){
   time+=dt;
   if(phase==='result'){if(time>.7)next()}
   else if(type===3){velocity-=820*dt;height+=velocity*dt;if(height<=0)settle(false)}
   else if(type===0){
    const dest=action<0?400:zones[action];
    keeper+=Math.max(-dt*660,Math.min(dt*660,dest-keeper));
    if(time>=duration)settle(Math.abs(keeper-zones[target])<60);
   }else if(phase==='flight'){
    if(time>=.42)settle(type===1?action===target:action!==target);
   }else if(time>=duration)settle(false);
  }
  c.fillStyle='#073827';c.fillRect(0,0,800,400);
  for(let i=0;i<8;i+=2){c.fillStyle='#105641';c.fillRect(i*100,0,100,400)}
  c.strokeStyle='#d5f3e7';c.lineWidth=3;c.strokeRect(22,18,756,364);
  const end=phase==='result',fraction=end?1:Math.min(1,time/duration);
  let x=400,y=330;
  if(type===3){
   c.fillStyle='#ffdb6866';c.fillRect(24,330-68-band(),752,band()*2);y=330-Math.max(0,height);
  }else if(type===1){
   zones.forEach((z,i)=>{if(i===target)dot(z,85,33,'#ffe278');dot(z,85,24,'#69cbff')});
   dot(zones[target],-25+106*(phase==='flight'?0:fraction),16,'#ff6268');
  }else{
   const top=type===0?270:38;
   c.fillStyle='#ffffff16';c.fillRect(54,top,692,92);
   for(let i=0;i<690;i+=24){c.fillStyle='#ffffff35';c.fillRect(55+i,top,1,92)}
   c.strokeRect(54,top,692,92);
   const k=type===0?keeper:zones[target];
   dot(k,top+42,28,'#f8bc37');dot(k-37,top+28,11,'white');dot(k+37,top+28,11,'white');
   if(type===0){x=400+(zones[target]-400)*fraction;y=58+fraction*242}
  }
  if((type===1||type===2)&&action>=0){
   const t=end?1:Math.min(1,time/.42);
   x=400+(zones[action]-400)*t;y=330-245*t-35*Math.sin(Math.PI*t);
  }
  dot(x,y+9,16,'#021e1a88');dot(x,y,15,'white');dot(x,y,6,'#0b2037');
  requestAnimationFrame(frame);
 }
 mode.onchange=level.onchange=describe;describe();requestAnimationFrame(frame);
}

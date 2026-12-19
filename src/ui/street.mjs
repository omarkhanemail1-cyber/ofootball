// A single short court. The keeper patrols the goal and the defender tracks the ball.
export function street(panel,add,button){
 add(panel,'p','Drag or use WASD to dribble. Tap the goal or press Space to shoot. Beat the defender in five attempts. Hit the gold ring for a target bonus.');
 const board=add(panel,'canvas');
 board.width=720;board.height=360;board.tabIndex=0;
 board.setAttribute('aria-label','Street court, attack right');
 board.style.cssText='display:block;width:100%;max-width:820px;touch-action:none;border-radius:14px;margin:12px auto';
 const ctx=board.getContext('2d'),out=add(panel,'output');
 out.style.display='block';
 const keys=new Set();
 let attempts=0,goals=0,bonus=0,running=false,time=0,last=0,frame=0;
 let player,defender,shot,aim,ring;
 function reset(){
  player={x:85,y:180};defender={x:395,y:180};shot=aim=null;
  ring=attempts%2?222:138;
 }
 function circle(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
 }
 function draw(){
  const keeper=180+Math.sin(time*2.7)*52;
  ctx.fillStyle='#133044';ctx.fillRect(0,0,720,360);
  ctx.strokeStyle='#66929c';ctx.lineWidth=2;
  ctx.strokeRect(15,15,690,330);ctx.strokeRect(550,65,155,230);
  ctx.beginPath();ctx.arc(360,180,65,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#66929c';ctx.fillRect(359,15,2,330);
  ctx.fillStyle='#83efc3';ctx.fillRect(695,110,12,140);
  circle(690,ring,16,'#ffcb52');circle(690,ring,10,'#133044');
  for(const [x,y,c] of [[player.x,player.y,'#55deff'],[defender.x,defender.y,'#ff726f'],[660,keeper,'#ffae73']]){
   circle(x,y+5,17,'#061d2b');circle(x,y,16,c);circle(x-3,y-3,8,'#253445');
  }
  circle(shot?.x??player.x+19,shot?.y??player.y,8,'white');
  out.textContent=(attempts===5?'Full time · ':'')+attempts+'/5 attempts · '+goals+' goals · '+bonus+' targets';
 }
 function shoot(y){
  if(!running||shot)return;
  const x=player.x+19;
  shot={x,y:player.y,slope:(y-player.y)/(695-x)};
 }
 function step(now){
  const dt=Math.min(.03,(now-last)/1000);last=now;
  if(!panel.open||!board.getClientRects().length){keys.clear();aim=null;running=false;return;}
  time+=dt;
  function move(p,x,y,speed){
   const f=Math.min(1,speed*dt/(Math.hypot(x,y)||1));p.x+=x*f;p.y+=y*f;
  }
  if(!shot){
   if(aim)move(player,aim.x-player.x,aim.y-player.y,235);
   else move(player,+keys.has('d')-keys.has('a'),+keys.has('s')-keys.has('w'),230);
   player.x=Math.max(32,Math.min(600,player.x));player.y=Math.max(32,Math.min(328,player.y));
  }else{shot.x+=dt*600;shot.y+=dt*600*shot.slope;}
  const ball=shot||{x:player.x+19,y:player.y};
  move(defender,ball.x-defender.x,ball.y-defender.y,80);
  const stopped=Math.hypot(ball.x-defender.x,ball.y-defender.y)<24||
    Math.hypot(ball.x-660,ball.y-180-Math.sin(time*2.7)*52)<24;
  if(stopped||ball.x>=695){
   if(!stopped&&Math.abs(ball.y-180)<=70){goals++;if(Math.abs(ball.y-ring)<=16)bonus++;}
   attempts++;reset();
  }
  draw();running=attempts<5;
  if(running)frame=requestAnimationFrame(step);
  else window.dispatchEvent(new CustomEvent("of-street-result",{detail:{goals,bonus}}));
 }
 board.onkeydown=e=>{
  const k=e.key.toLowerCase();
  if(!['w','a','s','d',' '].includes(k))return;
  e.preventDefault();aim=null;keys.add(k);
  if(k===' '&&!e.repeat)shoot(player.y);
 };
 board.onkeyup=e=>keys.delete(e.key.toLowerCase());
 board.onblur=()=>keys.clear();
 function point(e){
  const r=board.getBoundingClientRect();
  return {x:(e.clientX-r.left)*720/r.width,y:(e.clientY-r.top)*360/r.height};
 }
 board.onpointerdown=e=>{
  board.focus();const p=point(e);
  if(p.x>=620){shoot(p.y);return;}
  board.setPointerCapture(e.pointerId);aim=p;
 };
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))aim=point(e)};
 board.onlostpointercapture=()=>aim=null;
 button(panel,'Start street game',()=>{
  cancelAnimationFrame(frame);keys.clear();attempts=goals=bonus=time=0;
  reset();running=true;board.focus();last=performance.now();frame=requestAnimationFrame(step);
 });
 reset();draw();
}

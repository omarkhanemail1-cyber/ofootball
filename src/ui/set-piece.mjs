// A local free-kick practice board. All aiming and wall positions are pitch-relative.
export function freeKick({box,button,add}){
 const hint=add(box,'p','Tap inside the goal to aim. Use wall editing to add or remove defenders, then bend the ball around them.');
 const canvas=add(box,'canvas');canvas.width=820;canvas.height=400;canvas.setAttribute('aria-label','Free kick practice');
 const ctx=canvas.getContext('2d');
 const difficulty=add(add(box,'label','Difficulty '),'select');
 for(const label of ['Beginner','Professional','Legendary'])difficulty.add(new Option(label));
 let wall,editing=false,attempts=0,goals=0,aim=430,ball=null,keeper=410;
 const slider=(name,min,max,value)=>{
  const label=add(box,'label',name+' '),input=add(label,'input');Object.assign(input,{type:'range',min,max,value});
  input.oninput=()=>{if(!ball)draw()};return input;
 };
 const target=slider('Aim',180,640,430),curve=slider('Curl',-180,180,0),power=slider('Power',25,100,70);
 const result=add(box,'output');
 const edit=button(box,'Edit defenders',()=>{
  if(ball)return;editing=!editing;edit.setAttribute('aria-pressed',editing);
  hint.textContent=editing?'Tap below the goal to place or remove up to eight defenders.':'Tap the goal to aim, then select Shoot.';
  draw();
 });
 function reset(){
  if(ball)return;
  wall=Array.from({length:2+difficulty.selectedIndex},(_,i)=>[375+i*33,205]);
  keeper=410;draw();
 }
 difficulty.onchange=reset;
 button(box,'Reset wall',reset);
 canvas.onpointerdown=e=>{
  if(ball)return;
  const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*820/rect.width,y=(e.clientY-rect.top)*400/rect.height;
  if(editing&&y>120&&y<315){
   const i=wall.findIndex(([a,b])=>Math.hypot(a-x,b-y)<23);
   if(i>=0)wall.splice(i,1);else if(wall.length<8)wall.push([x,y]);
  }else target.value=x;
  draw();
 };
 const arc=t=>[410+(aim-410)*t+Number(curve.value)*Math.sin(Math.PI*t),355-296*t];
 function draw(){
  aim=Number(target.value);
  ctx.fillStyle='#136246';ctx.fillRect(0,0,820,400);
  ctx.strokeStyle='white';ctx.lineWidth=4;ctx.strokeRect(225,12,370,70);ctx.strokeRect(90,82,640,205);
  ctx.fillStyle='#e8bb46';ctx.fillRect(keeper-32,47,64,23);
  ctx.fillStyle='#ed5647';for(const [x,y] of wall){ctx.fillRect(x-13,y-14,26,28)}
  if(!ball){
   ctx.fillStyle='#bbff64';for(let i=0;i<=24;i++)ctx.fillRect(...arc(i/24),5,5);
  }
  ctx.beginPath();ctx.arc(...(ball||[410,355]),10,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
  result.textContent=goals+' goals / '+attempts+' attempts · '+wall.length+' defenders';
 }
 function end(msg){
  attempts++;hint.textContent=msg;
  ball=null;difficulty.disabled=target.disabled=power.disabled=curve.disabled=false;keeper=410;draw();
 }
 button(box,'Shoot',()=>{
  if(ball)return;
  if(editing)edit.click();
  difficulty.disabled=target.disabled=power.disabled=curve.disabled=true;
  const start=performance.now(),duration=1350-8*Number(power.value),level=difficulty.selectedIndex;
  let previous=0;ball=arc(0);
  function frame(now){
   if(!canvas.isConnected||!box.closest('dialog')?.open)return;
   const t=Math.min(1,(now-start)/duration);
   for(let f=previous;f<=t;f+=.007){
    const [x,y]=arc(f);
    if(wall.some(([a,b])=>Math.abs(x-a)<21&&Math.abs(y-b)<22))return end('Blocked by the wall. Try more curl.');
   }
   previous=t;ball=arc(t);
   const reach=Math.max(0,(now-start-300+level*70)*(.12+.045*level));
   keeper=410+Math.sign(aim-410)*Math.min(reach,Math.abs(aim-410));
   draw();
   if(t<1)return requestAnimationFrame(frame);
   if(aim<235||aim>585)return end('Wide of the post.');
   if(Math.abs(keeper-aim)<42)return end('Saved. Try a faster strike.');
   goals++;end('Goal!');
  }
  requestAnimationFrame(frame);
 });
 reset();
}

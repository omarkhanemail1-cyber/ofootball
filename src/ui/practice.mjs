import {controllerKeys} from '../input/controller.mjs';
export function practice({container,dialog,button,add,complete,save,read}){
 const tip=add(container,'p','Dribble between the orange cones in order. Tap a target, drag, use arrows / WASD or the left stick.');
 const canvas=add(container,'canvas');canvas.width=960;canvas.height=390;
 canvas.setAttribute('aria-label','Football slalom. Move through the highlighted cone gate.');
 canvas.tabIndex=0;
 const output=add(container,'output');output.setAttribute('aria-live','polite');
 const gates=[[205,110],[380,275],[560,108],[730,276],[876,186]];
 const ctx=canvas.getContext('2d'),keys=new Set(),events=new AbortController(),options={signal:events.signal};
 let player,index,target,start,frame,prev=0,finished=false;
 function restart(){
  player=[65,195];target=null;index=0;start=0;finished=false;
  output.textContent='Gate 1 / 5';canvas.focus({preventScroll:true});
 }
 const retry=button(container,'Retry',restart);
 const next=button(container,'Skip training',complete);
 const assist=button(container,'Show next move',()=>{target=gates[index]});
 function point(e){
  const r=canvas.getBoundingClientRect();
  target=[(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*390/r.height];
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);point(e)};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))point(e)};
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  const k=e.key.toLowerCase();if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;
  e.preventDefault();keys[type==='keydown'?'add':'delete'](k);
 },options);
 window.addEventListener('blur',()=>keys.clear(),options);
 function clean(){events.abort();cancelAnimationFrame(frame)}
 dialog.addEventListener('close',clean,{once:true});
 function circle(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 function draw(now){
  if(!dialog.open||!canvas.isConnected){clean();return}
  const dt=Math.min(.05,(now-prev)/1000);prev=now;
  let pad;
  try{pad=controllerKeys(Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard'),false)}catch{}
  const held=(letter,arrow)=>Number(keys.has(letter)||keys.has(arrow.toLowerCase())||pad?.has(arrow));
  let dx=held('d','ArrowRight')-held('a','ArrowLeft'),dy=held('s','ArrowDown')-held('w','ArrowUp');
  if(dx||dy)target=null;
  else if(target){dx=target[0]-player[0];dy=target[1]-player[1]}
  const distance=Math.hypot(dx,dy),step=Math.min(target?distance:Infinity,dt*226);
  const moving=!finished&&distance>.5;
  if(moving){
   if(!start)start=now;
   player[0]=Math.max(26,Math.min(934,player[0]+dx*step/distance));
   player[1]=Math.max(25,Math.min(365,player[1]+dy*step/distance));
   const [x,y]=gates[index];
   if(Math.abs(player[0]-x)<23&&Math.abs(player[1]-y)<38){
    index++;target=null;
    if(index===gates.length){
     finished=true;const time=((now-start)/1000).toFixed(1);
     const best=Math.min(Number(read('ofConeBest'))||Infinity,+time);
     save('ofConeBest',String(best));save('ofDribbleComplete','1');
     output.textContent='Complete · '+time+' s · Best '+best+' s';
     next.textContent='Continue →';assist.disabled=true;
    }else output.textContent='Gate '+(index+1)+' / 5';
   }
  }
  ctx.fillStyle='#116342';ctx.fillRect(0,0,960,390);
  for(let i=0;i<960;i+=160){ctx.fillStyle='#ffffff0c';ctx.fillRect(i,0,80,390)}
  ctx.strokeStyle='#d4ffe099';ctx.lineWidth=3;ctx.strokeRect(15,15,930,360);
  ctx.strokeStyle="#ecfff6bb";ctx.lineWidth=1;ctx.strokeRect(900,122,44,146);
  for(let i=0;i<5;i++)ctx.strokeRect(900+i*9,122,1,146);
  for(let i=0;i<14;i++)ctx.strokeRect(900,122+i*11,44,1);
  const [x,y]=player;
  if(!finished){
   const [tx,ty]=gates[index];
   ctx.strokeStyle='#c2ff50';ctx.setLineDash([10,12]);ctx.lineDashOffset=-now/25;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();ctx.setLineDash([]);
   circle(tx,ty,25+4*Math.sin(now/155),'#cafc633b');
  }
  gates.forEach(([gx,gy],i)=>{
   for(const side of [-1,1]){
    const cy=gy+side*54;
    circle(gx,cy,15,'#00291777');circle(gx,cy-3,13,i<index?'#89e593':'#ff771b');
    circle(gx,cy-6,8,'white');circle(gx,cy-8,5,'#f65b16');
   }
   ctx.fillStyle=i===index?'#d7ff69':'white';ctx.font='bold 24px system-ui';ctx.textAlign='center';
   ctx.fillText(i<index?'✓':i+1,gx,gy+8);
  });
  const swing=moving?Math.sin(now/68)*8:0;
  circle(x,y+5,23,'#06291688');
  for(const sign of [-1,1])circle(x+swing*sign,y+sign*10,7,'#ffcc4c');
  circle(x,y,18,'#124fff');ctx.fillStyle='#f43751';ctx.fillRect(x-5,y-17,10,34);
  circle(x-3,y-3,11,'#593121');circle(x-5,y-4,9,'#160e15');
  const bx=x+24+Math.abs(swing)*.7;
  circle(bx,y,10,'white');circle(bx,y,4,'#152336');
  frame=requestAnimationFrame(draw);
 }
 retry.onclick=()=>{assist.disabled=false;next.textContent='Skip training';restart()};
 restart();frame=requestAnimationFrame(draw);
}

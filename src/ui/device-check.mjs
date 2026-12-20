import {controllerKeys} from '../input/controller.mjs?v=29';

export function deviceCheck({section,add,button}){
 const panel=section(5,'Phone & controller test');
 panel.id='deviceTest';
 add(panel,'p','Hold two fingers on the test area and rotate your phone. Then connect a standard controller, press a button and move the stick. No results are uploaded.');
 const screen=add(panel,'p');
 const area=add(panel,'div','Touch here');
 area.style.cssText='touch-action:none;user-select:none;display:grid;place-items:center;min-height:130px;border:2px dashed #63dfbd;background:#143449;color:white;border-radius:14px';
 const touch=add(panel,'p');
 const controller=add(panel,'p');
 let max=0,rotated=false,initial=null;
 const pointers=new Set(),seen=new Set();
 const actions={ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',j:'Pass',k:'Shoot',l:'Through',e:'Skill',Shift:'Sprint'};
 function update(){
  if(!panel.open||!panel.getClientRects().length||document.hidden)return;
  const orientation=innerWidth>innerHeight?'Landscape':'Portrait';
  initial??=orientation;
  rotated||=initial!==orientation;
  screen.textContent=orientation+' · '+innerWidth+' × '+innerHeight+(rotated?' · Rotation detected':'');
  touch.textContent='Fingers now '+pointers.size+' · Peak '+max+(max>=2?' · Multi-touch detected':'');
  let pad;
  try{pad=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard');}catch{}
  const active=[...controllerKeys(pad,false)].map(k=>actions[k]);
  if(pad?.buttons[9]?.pressed)active.push('Pause');
  for(const name of active)seen.add(name);
  controller.textContent=(pad?'Connected · '+(active.join(', ')||'Released'):'No standard controller detected')+
    ' · Tested '+seen.size+'/'+(Object.keys(actions).length+1)+' · '+[...seen].join(', ');
 }
 area.onpointerdown=e=>{
  if(e.pointerType!=='touch')return;
  area.setPointerCapture(e.pointerId);pointers.add(e.pointerId);
  max=Math.max(max,pointers.size);update();
 };
 area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{pointers.delete(e.pointerId);update()};
 button(panel,'Reset device test',()=>{max=0;rotated=false;initial=null;pointers.clear();seen.clear();update()});
 let timer;
 panel.ontoggle=()=>{
  clearInterval(timer);
  pointers.clear();
  if(panel.open){update();timer=setInterval(update,100)}
 };
 window.addEventListener('blur',()=>pointers.clear());
}

// Deliberately opt-in. Keep aggregate values only, in this tab.
export function matchCheck({section,add,button}){
 const panel=section(5,'Match performance test');
 panel.id='matchCheck';
 add(panel,'p','Arm before kick-off, then play a full match. Change orientation and interrupt a gesture to test recovery. Results stay in this tab. Frame timing measures browser callbacks. Battery readings depend on device support and charging.');
 const report=add(panel,'output');
 report.style.whiteSpace='pre-line';
 let armed=false,sample=null,handle=0,battery=null;
 const arm=button(panel,'Measure next match',()=>{
  if(sample||armed)return;
  armed=true;arm.disabled=true;
  report.textContent='Waiting for kick-off';
  navigator.getBattery?.().then(b=>{battery=b}).catch(()=>{});
 });
 function stop(label){
  cancelAnimationFrame(handle);
  const s=sample;
  if(s){
   const power=battery&&s.level!=null?Math.round(s.level*100)+'% → '+Math.round(battery.level*100)+'%'+(battery.charging||s.charging?' · charging detected':''):'unavailable';
   let cumulative=0;
   const p95=s.delays.findIndex(count=>(cumulative+=count)>=s.frames*.95);
   report.textContent=[
    label+' · '+Math.round(s.elapsed/1000)+' active seconds',
    (s.elapsed?Math.round(1000*s.frames/s.elapsed):0)+' FPS · '+s.slow+' frames over 50 ms',
    s.frames?'95th percentile frame time '+(p95>=500?'500+':p95)+' ms · '+s.reduced+' frames at low quality':'No active frames measured',
    'Touch presses '+s.touches+' · Cancelled '+s.cancelled+' · Rotations '+s.rotations,
    'Battery '+power
   ].join('\n');
  }else report.textContent=label;
  armed=false;arm.disabled=false;sample=null;
 }
 button(panel,'Stop measurement',()=>stop('Stopped'));
 function frame(time){
  if(!sample)return;
  if(!document.getElementById('match').classList.contains('active'))return stop('Left match');
  if(seconds>=matchDuration)return stop('Full time');
  if(paused||document.hidden||kickoffSide)sample.last=null;
  else{
   if(sample.last!=null){
    const dt=time-sample.last;
    sample.delays[Math.min(500,Math.ceil(Math.max(0,dt)))]++;
    if(document.getElementById('match').dataset.quality==='low')sample.reduced++;
    sample.frames++;sample.elapsed+=dt;if(dt>50)sample.slow++;
   }
   sample.last=time;
  }
  handle=requestAnimationFrame(frame);
 }
 window.addEventListener('of-reset',()=>{
  if(sample)return stop('Restarted');
  if(!armed)return;
  sample={delays:new Uint32Array(501),reduced:0,touches:0,cancelled:0,rotations:0,elapsed:0,frames:0,slow:0,
    landscape:innerWidth>innerHeight,level:battery?.level,charging:battery?.charging};
  report.textContent='Measuring match';
  handle=requestAnimationFrame(frame);
 });
 window.addEventListener('of-result',()=>{if(sample)stop('Full time')});
 document.addEventListener('visibilitychange',()=>{if(sample)sample.last=null});
 window.addEventListener('resize',()=>{
  if(sample&&sample.landscape!==(innerWidth>innerHeight)){
   sample.landscape=innerWidth>innerHeight;sample.rotations++;
  }
 });
 for(const type of ['pointerdown','pointercancel'])document.getElementById('match').addEventListener(type,e=>{
  if(sample&&e.pointerType==='touch')sample[type==='pointerdown'?'touches':'cancelled']++;
 },true);
}

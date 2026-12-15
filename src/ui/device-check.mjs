import {controllerKeys} from '../input/controller.mjs';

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
 const actions={ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',j:'Pass',k:'Shoot',l:'Through',Shift:'Sprint'};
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
    ' · Tested '+seen.size+'/9 · '+[...seen].join(', ');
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

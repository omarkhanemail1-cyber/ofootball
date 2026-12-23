"""Drive actual drill controls and advance the animation clock in an isolated document."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=which('chromium'))
 p=b.new_page()
 p.goto('http://localhost:8081')
 print(p.evaluate("""async()=>{
 const {drills}=await import('./src/ui/drills.mjs');
 const {practice}=await import('./src/ui/practice.mjs');
 const dialog=document.createElement('dialog');document.body.append(dialog);dialog.showModal();
 const add=(p,k,t='')=>{let node=document.createElement(k);node.textContent=t;p.append(node);return node};
 const button=(p,t,f)=>{const node=add(p,'button',t);node.onclick=f;return node};
 const random=Math.random,raf=requestAnimationFrame;
 let frame,clock=0;
 const run=n=>{while(n-->0)frame(clock+=40)};
 const result=[];
 try{
  Math.random=()=>.03;window.requestAnimationFrame=f=>{frame=f;return 0};
  const box=add(dialog,'section');
  drills({box,button,add,dialog});
  const [mode,difficulty]=box.querySelectorAll('select');
  const [start,left,centre,right]=box.querySelectorAll('button');
  for(const d of [0,1,2])for(const i of [0,1,2,3]){
   mode.selectedIndex=i;difficulty.selectedIndex=d;mode.onchange();start.click();
   const pitch=box.querySelector('canvas');
   for(let t=0;t<500;t++){
    if(i===3)pitch.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
    else if(i===2)right.click();else left.click();
    run(1);
   }
   result.push(box.querySelector('output').textContent);
  }
  box.remove();const panel=add(dialog,'div');
  practice({container:panel,button,add,dialog,complete:()=>{},save:()=>{},read:()=>null});
  const canvas=panel.querySelector('canvas');
  canvas.setPointerCapture=()=>{};
  for(const [x,y] of [[205,110],[380,275],[560,108],[730,276],[876,186]]){
   const r=canvas.getBoundingClientRect();
   canvas.onpointerdown({clientX:r.x+x*r.width/960,clientY:r.y+y*r.height/390});
   run(38);
  }
  result.push(panel.querySelector('output').textContent);
  if(!result.every((t,i)=>t.includes('Complete')&&(i===12||t.includes('5 / 5'))))throw Error(JSON.stringify(result));
  return result;
 }finally{Math.random=random;window.requestAnimationFrame=raf;dialog.close();dialog.remove()}
}"""))
 b.close()

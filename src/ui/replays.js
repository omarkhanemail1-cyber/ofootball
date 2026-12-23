// Sampled match positions. Edits affect this viewing session only.
function ofAddHighlights(parent,events=ofMatchEvents){
 const button=document.createElement('button');
 button.textContent='▶ Watch highlights';
 parent.append(button);
 button.onclick=()=>{
  const clips=events.filter(e=>e.clip?.length&&['goal','shot','skill','play'].includes(e.type));
  const panel=document.createElement('dialog');
  panel.id='replayEditor';
  panel.style.cssText='background:#101827;color:white;border:none;border-radius:12px;max-width:94vw;text-align:center';
  panel.innerHTML=`<h3>Match highlights</h3><canvas width="700" height="450" style="display:block;max-width:100%;max-height:49vh;margin:auto;aspect-ratio:14/9"></canvas>
   <div><label>Clip <select></select></label> <label>Start <input type="range"></label>
   <label>End <input type="range"></label> <output></output></div>
   <button>Pause</button> <button>Next highlight</button> <button>Back to match report</button>`;
  (document.fullscreenElement||document.body).append(panel);
  panel.showModal();
  const priorPause=paused,startedAt=seconds;
  const live=document.getElementById('match').classList.contains('active')&&seconds<matchDuration;
  if(live)paused=true;
  const label=panel.querySelector('h3'),canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d');
  const [start,end]=panel.querySelectorAll('input'),duration=panel.querySelector('output');
  const select=panel.querySelector('select'),[toggle,next,close]=panel.querySelectorAll('button');
  let timer,index=0,frame=0;
  const stop=()=>{clearInterval(timer);timer=null;toggle.textContent='Play';};
  panel.onclose=()=>{stop();panel.remove();if(live&&seconds===startedAt&&document.getElementById('match').classList.contains('active'))paused=priorPause};
  close.onclick=()=>panel.close();
  if(!clips.length){
   label.textContent='No recorded highlights this match';
   for(const el of [canvas,select.parentElement.parentElement,toggle,next])el.remove();
   return;
  }
  const cuts=clips.map((e,i)=>{
   select.add(new Option(e.minute+'′ '+e.type+' · '+e.name,i));
   return [0,e.clip.length-1];
  });
  const angle=document.createElement('select');
  angle.setAttribute('aria-label','Replay camera');
  for(const name of ['Director','Wide','Follow ball','Behind goal'])angle.add(new Option(name));
  canvas.after(angle);angle.onchange=draw;
  if(clips.some(e=>e.clip[0].colors))window.prepareHighlightCamera?.().then(ok=>{
   if(ok&&panel.open)draw();
  });
  function draw(){
   const e=clips[index],sample=e.clip[frame];
   label.textContent=e.minute+'′ · '+e.type.toUpperCase()+' · '+e.name;
   duration.value=((cuts[index][1]-cuts[index][0]+1)/10).toFixed(1)+' s';
   ctx.fillStyle='#247344';ctx.fillRect(0,0,700,450);

   const mode=angle.selectedIndex|| (frame<cuts[index][1]*.45?1:frame<cuts[index][1]*.8?2:3);
   if(window.drawHighlightCamera?.(ctx,e.clip,frame,['','broadcast','follow','behind'][mode]))return;
   ctx.save();
   const bx=sample.b[0]*7,by=sample.b[1]*4.5;
   if(mode===2){
    ctx.translate(-Math.min(420,Math.max(0,bx*1.6-350)),-Math.min(270,Math.max(0,by*1.6-225)));
    ctx.scale(1.6,1.6);
   }else if(mode===3){
    ctx.translate(350,225);ctx.rotate(bx>350?Math.PI/2:-Math.PI/2);
    ctx.scale(1.4,1.4);ctx.translate(bx>350?-545:-155,-225);
   }
   for(let i=0;i<10;i+=2){ctx.fillStyle='#ffffff0c';ctx.fillRect(70*i,0,70,450)}
   ctx.strokeStyle='white';ctx.lineWidth=2;
   for(const x of [12,578])ctx.strokeRect(x,110,110,230);
   for(const x of [1,688])ctx.strokeRect(x,188,11,74);
   ctx.strokeStyle='white';ctx.strokeRect(12,12,676,426);
   ctx.beginPath();ctx.moveTo(350,12);ctx.lineTo(350,438);ctx.stroke();
   ctx.beginPath();ctx.arc(350,225,55,0,Math.PI*2);ctx.stroke();
   sample.p.forEach(([x,y,d],i)=>{
    if(d)return;
    ctx.fillStyle=i<11?'#36a5ff':'#ff6262';
    ctx.beginPath();ctx.arc(x*7,y*4.5,7,0,Math.PI*2);ctx.fill();
   });
   ctx.fillStyle='white';ctx.beginPath();ctx.arc(sample.b[0]*7,sample.b[1]*4.5,4,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function load(i){
   index=i;select.selectedIndex=i;
   start.max=end.max=clips[i].clip.length-1;
   [start.value,end.value]=cuts[i];
   frame=cuts[i][0];draw();
  }
  function play(){
   toggle.textContent='Pause';
   timer=setInterval(()=>{
    if(frame<cuts[index][1]){frame++;draw();}
    else if(index+1<clips.length)load(index+1);
    else{stop();toggle.textContent='Replay';}
   },100);
  }
  start.oninput=end.oninput=()=>{
   stop();
   cuts[index]=[Math.min(+start.value,+end.value),+end.value];
   start.value=frame=cuts[index][0];draw();
  };
  toggle.onclick=()=>{
   if(timer)return stop();
   if(frame===cuts[index][1])load(index);
   play();
  };
  select.onchange=()=>load(select.selectedIndex);
  next.onclick=()=>load((index+1)%clips.length);
  if(clips.some(c=>c.type==='goal'))window.dispatchEvent(new Event('goal-replay'));
  load(0);play();
 };
}

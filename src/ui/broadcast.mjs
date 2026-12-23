const $=id=>document.getElementById(id);
function add(parent,tag,text=''){
 const el=document.createElement(tag);
 el.textContent=text;parent.append(el);return el;
}
function panel(i,title,id){
 const box=add($('ofCategoryArea').children[i],'details');
 box.id=id;box.className='card';add(box,'summary',title);return box;
}
function button(parent,text,fn){
 const el=add(parent,'button',text);el.type='button';el.onclick=fn;return el;
}
function choice(parent,label,values){
 const el=add(add(parent,'label',label+' '),'select');
 values.forEach(v=>el.add(new Option(v,v)));return el;
}
const hub=panel(2,'Watch a match & split screen','broadcast26');
add(hub,'p','Watch two CPU teams. A key or touch takes control for the rest of the exhibition. No progress or rewards. Split view follows both goals.');
const teams=[...new Set(Object.values(LEAGUES).flat())].sort();
const home=choice(hub,'Home side',teams),away=choice(hub,'Visitors',teams);
home.value='Barcelona';away.value='Real Madrid';
const view=choice(hub,'Camera',['Match camera','Split screen']);
const msg=add(hub,'p');
button(hub,'Watch exhibition',()=>{
 if(home.value===away.value){msg.textContent='Choose two teams.';return}
 homeClub=home.value;awayClub=away.value;setupKits();startMatch();
 spectating26=exhibition26=true;
 split.hidden=view.selectedIndex===0;
});
const split=add($('field'),'canvas');
split.id='dual26';split.width=960;split.height=460;split.hidden=true;
split.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:24;pointer-events:none';
const ctx=split.getContext('2d');
let coop=false,runner=-1;
const directions=new Set();
add(hub,'h3','Pro Clubs · local co-op');
add(hub,'p','One keyboard, two roles. Player one controls the ball with the configured keys. Player two moves the yellow runner with arrows and calls for a pass with /. Roles follow possession. Choose Split screen above for both halves.');
const runnerLabel=add($('clock').parentElement,'span');
runnerLabel.hidden=true;
button(hub,'Start co-op fixture',()=>{
 if(home.value===away.value){msg.textContent='Choose two teams.';return}
 homeClub=home.value;awayClub=away.value;setupKits();startMatch();
 coop=true;runner=8;requestAnimationFrame(run);runnerLabel.hidden=false;
 split.hidden=view.selectedIndex===0;
});
window.addEventListener('of-reset',()=>{coop=false;runner=-1;runnerLabel.hidden=true;directions.clear()});
window.addEventListener('blur',()=>directions.clear());
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
 if(!coop||!$('match').classList.contains('active')||seconds>=matchDuration||
   !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','/'].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(type==='keyup'){directions.delete(e.key);return}
 if(paused||restartMode||kickoffSide)return;
 autoManual();
 if(e.key!=='/'){directions.add(e.key);return}
 if(!e.repeat&&!flight&&possession==='home'&&runner!==activePlayer&&!players[runner]?.dismissed){
  autoPassTarget=runner;
  try{pass(false)}finally{autoPassTarget=-1}
 }
},true);
window.ofRunner26={
 start(){coop=true;runner=8;runnerLabel.hidden=false;requestAnimationFrame(run)},
 slot(){return Math.max(0,runner)},
 input(mask,canCall){
  directions.clear();
  ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].forEach((k,i)=>{if(mask&(1<<i))directions.add(k)});
  if(canCall&&(mask&16)&&!paused&&!restartMode&&!kickoffSide&&!flight&&possession==='home'&&runner>0&&runner!==activePlayer){
   autoPassTarget=runner;
   try{pass(false)}finally{autoPassTarget=-1}
  }
 },
 stop(){coop=false;directions.clear();runnerLabel.hidden=true}
};
const normalChase=chase;
chase=function(i,...args){
 if(coop&&i===runner&&directions.size&&!restartMode&&!kickoffSide&&!flight)return;
 return normalChase(i,...args);
};
let lastMove=0;
function run(now){
 const dt=Math.min(.05,(now-lastMove)/1000);lastMove=now;
 if(!coop||!$('match').classList.contains('active')||seconds>=matchDuration)return;
 requestAnimationFrame(run);
 if(paused||restartMode||kickoffSide)return;
 if(runner===activePlayer||players[runner]?.dismissed)runner=players.findIndex((p,i)=>i>0&&i<11&&i!==activePlayer&&!p.dismissed);
 if(runner<1)return;
 const name='P2 · #'+bigIdentity(runner).number;
 if(runnerLabel.textContent!==name)runnerLabel.textContent=name;
 if(!directions.size||flight)return;
 autoManual();
 const dx=Number(directions.has('ArrowRight'))-Number(directions.has('ArrowLeft'));
 const dy=Number(directions.has('ArrowDown'))-Number(directions.has('ArrowUp'));
 const p=players[runner];
 normalChase(runner,p.x+dx*10*attackSign,p.y+dy*10*attackSign,dt);
}

function side(offset,dir){
 ctx.save();ctx.translate(offset,0);ctx.beginPath();ctx.rect(0,0,480,460);ctx.clip();
 ctx.fillStyle='#10352f';ctx.fillRect(0,0,480,460);
 ctx.translate(240,230);
 ctx.rotate(dir?Math.PI/2:-Math.PI/2);
 ctx.fillStyle='#197055';ctx.fillRect(-207,-194,414,388);
 ctx.strokeStyle='#d0f2d9';ctx.lineWidth=2;
 ctx.strokeRect(-207,-194,414,388);ctx.strokeRect(-121,-194,242,104);
 ctx.strokeRect(-54,-194,108,37);ctx.strokeRect(-25,-212,50,18);
 ctx.beginPath();ctx.arc(0,194,55,Math.PI,2*Math.PI);ctx.stroke();
 for(const [i,p] of [...players,ballPos].entries()){
  if(p.dismissed)continue;
  const x=(dir?1:-1)*(p.y-50)*4.14,y=((dir?100-p.x:p.x)-25)*7.76;
  if(Math.abs(y)>198)continue;
  ctx.fillStyle=i===22?'white':i===runner?'#ffe15c':i<11?'#81dafe':'#ffab86';
  ctx.beginPath();ctx.arc(x,y,i===22?5:10,0,Math.PI*2);ctx.fill();
  if(i!==22){
   ctx.save();ctx.translate(x,y);ctx.rotate(dir?-Math.PI/2:Math.PI/2);
   ctx.fillStyle='#091421';ctx.textAlign='center';ctx.font='bold 11px sans-serif';
   ctx.fillText(bigIdentity(i).number,0,4);ctx.restore();
  }
 }
 ctx.restore();
}
const audioPanel=panel(5,'Broadcast sound & accessibility','sound26');
const captions=choice(audioPanel,'Commentary',['Standard','Two commentators']);
const music=choice(audioPanel,'Stadium sounds',['Off','Original theme','Goal chant','Theme and chant']);
add(audioPanel,'p','Original instrumental theme and a two-part stadium refrain. Captions work with audio muted.');
const label=add($('match'),'p');label.hidden=true;label.setAttribute('aria-live','polite');
let audio,loop;
// A small synthetic choir. Resonant filters shape the harmonics into "oh" and "ah".
function chantVoices(tones){
 const start=audio.currentTime;
 const mix=audio.createGain();mix.gain.value=.046;mix.connect(audio.destination);
 for(const detune of [-37,-12,9,32]){
  const voice=audio.createOscillator(),gain=audio.createGain();
  voice.type='sawtooth';voice.detune.value=detune;
  voice.connect(gain);
  const formants=[500,900,2500].map(hz=>{
   const f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;f.Q.value=6;
   gain.connect(f).connect(mix);return f;
  });
  tones.forEach((pitch,i)=>{
   const t=start+i*.24+(detune+37)*.0006;
   const vowel=i%4===3?[750,1150,2500]:[500,900,2500];
   formants.forEach((f,j)=>f.frequency.setTargetAtTime(vowel[j],t,.025));
   voice.frequency.setValueAtTime((pitch||196)*(detune<0?.6:.8),t);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(pitch?1:0,t+.04);
   gain.gain.linearRampToValueAtTime(0,t+.23);
  });
  voice.start(start);voice.stop(start+tones.length*.24+.06);
 }
}
function notes(sequence,chant=false){
 if(!audio||audio.state!=='running')return;
 if(chant)return chantVoices(sequence);
 sequence.forEach((n,i)=>{
  if(!n)return;
  const t=audio.currentTime+i*.25;
  for(const voice of [1,.5]){
   const osc=audio.createOscillator(),gain=audio.createGain();
   osc.type='triangle';osc.frequency.value=n*voice;
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.028,t+.02);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.32);
   osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.34);
  }
 });
}
// The Pages mirror only forwards selected film paths. Load music from the upstream host.
const soundtrack=new Audio();
// Keep file identifiers independent of the running order.
const playlist=[
 ['team0','Golden Kickoff'],
 ['team15','Fast Lane'],
 ['team1','On the Move'],
 ['team2','Coast Road'],
 ['team3','Laces Tight'],
 ['team4','South End'],
 ['team16','Rio Rush'],
 ['team5','Easy Finish'],
 ['team6','Electric Grass'],
 ['team7','Open Space'],
 ['team8','Touchline'],
 ['team9','In Flight'],
 ['team10','Cool Head'],
 ['team11','Comeback'],
 ['team12','Home Crowd'],
 ['team13','Extra Time'],
 ['team17','Top Corner'],
 ['team14','Lap of Honour']
];
const base=location.hostname==='ofootball-matchday.pages.dev'
 ? 'https://omarkhanemail1-cyber.github.io/ofootball/assets/cinema/' : 'assets/cinema/';
let index=0,enabled=true,waiting=false,failures=0;
try{enabled=localStorage.getItem('ofMusic')!=='off'}catch{}
let shuffled=false,volume=37,order=[];
try{
 shuffled=localStorage.ofShuffle==='true';
 const saved=Number(localStorage.ofVolume);
 if(Number.isInteger(saved)&&saved>=0&&saved<=100)volume=saved;
}catch{}
function arrange(){
 order=playlist.map((_,i)=>i);
 if(!shuffled)return;
 order.splice(index,1);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 order.unshift(index);
}
arrange();
soundtrack.preload='none';
function loadSong(){
 // The matchday masters are level matched at -17 LUFS.
 soundtrack.volume=volume/100;
 soundtrack.src=base+playlist[index][0]+'.mp4';
}

loadSong();
const toggle=button(document.querySelector('header'),'',()=>{
 setMusic(!enabled||waiting);
});
toggle.id='ofMusic';
const homeButton=toggle.previousElementSibling;
const dock=add(document.body,'div');
dock.style.cssText='display:flex;align-items:center;gap:3px';
dock.append(toggle);
const controls=add(document.body,'div');
controls.id='musicControls';
controls.popover='auto';
controls.style.cssText='position:fixed;inset:64px 10px auto auto;margin:0;width:min(330px,94vw);box-sizing:border-box;padding:16px;background:#0c2030;color:white;border:1px solid #49717c;border-radius:16px;box-shadow:0 12px 40px #0007';
const menu=button(dock,'☷',()=>controls.togglePopover());
menu.setAttribute('aria-label','Music controls');
menu.style.cssText='width:38px;padding:0;height:38px;background:#26354b;color:white;border-radius:50%;font-size:20px';
const nowPlaying=add(controls,'strong');
const row=add(controls,'div');
row.style.cssText='display:flex;gap:6px;margin:14px 0';
button(row,'Previous',()=>skip(-1));
button(row,'Next',()=>skip(1));
const shuffle=button(row,'Shuffle',()=>{
 shuffled=!shuffled;
 arrange();
 try{localStorage.ofShuffle=shuffled}catch{}
 syncTrack();
});
for(const b of row.children)b.style.cssText='padding:9px 6px;font-size:13px;flex:1;width:auto;color:white;background:#26354b';
const volumeLabel=add(controls,'label');
const level=add(volumeLabel,'span','Volume '+volume+'%');
const slider=add(volumeLabel,'input');
slider.type='range';
slider.min=0;slider.max=100;slider.value=volume;
slider.style.cssText='display:block;width:100%;accent-color:#48e3b6';
slider.oninput=()=>{
 volume=Number(slider.value);
 level.textContent='Volume '+volume+'%';
 soundtrack.volume=volume/100;
 try{localStorage.ofVolume=String(volume)}catch{}
};
function placeMusic(){
 const arriving=document.body.classList.contains('arriving');
 if(arriving)document.body.append(dock);
 else homeButton.before(dock);
 dock.style.position=arriving?'fixed':'';
 dock.style.top='max(10px,env(safe-area-inset-top))';
 dock.style.right='12px';
 dock.style.zIndex='100005';
}
toggle.style.cssText='width:auto;min-height:38px;padding:8px 12px;border-radius:20px;white-space:nowrap;font-size:13px';
placeMusic();
new MutationObserver(placeMusic).observe(document.body,{attributeFilter:['class']});
function syncTrack(){
 toggle.textContent=waiting?'♫ Play music':enabled?'♫ Music On':'♫ Music Off';
 toggle.style.background=enabled&&!waiting?'#08725e':'#26354b';
 toggle.style.color='white';
 toggle.setAttribute('aria-pressed',String(enabled&&!waiting));
 toggle.title=localTrack?'Your file':playlist[index][1];
 nowPlaying.textContent=toggle.title;
 shuffle.setAttribute('aria-pressed',String(shuffled));
 shuffle.style.background=shuffled?'#08725e':'#26354b';
 shuffle.textContent=shuffled?'Shuffle ✓':'Shuffle';
}
function setMusic(on){
 enabled=on;
 waiting=false;
 try{localStorage.setItem('ofMusic',on?'on':'off')}catch{}
 if(on)startTrack();
 else{
  soundtrack.pause();
  info.textContent='Music paused.';
 }
 syncTrack();
}
function unlock(event){
 if(waiting&&enabled&&!toggle.contains(event.target))startTrack();
}
for(const type of ['click','keydown','touchend'])document.addEventListener(type,unlock,true);
soundtrack.onended=()=>{
 if(!enabled||localTrack)return;
 advance(1);
}
function skip(step){
 if(localTrack){
  URL.revokeObjectURL(localTrack);
  localTrack=null;
  soundtrack.loop=false;
 }
 failures=0;
 advance(step,true);
}
function advance(step,manual=false){
 index=order[(order.indexOf(index)+step+order.length)%order.length];
 loadSong();
 if(manual)setMusic(true);else startTrack();
}
const pick=add(audioPanel,'input');
pick.type='file';
pick.accept='audio/*,video/mp4,.mp4';
pick.hidden=true;
button(audioPanel,'Choose MP4 or audio file',()=>pick.click());
const info=add(audioPanel,'p','Music loops without video. Your chosen file stays on this device until reload.');
info.setAttribute('role','status');
let localTrack;
pick.onchange=()=>{
 const file=pick.files[0];
 if(!file)return;
 soundtrack.pause();
 if(localTrack)URL.revokeObjectURL(localTrack);
 soundtrack.src=localTrack=URL.createObjectURL(file);
 pick.value='';
 soundtrack.volume=volume/100;
 soundtrack.loop=true;
 setMusic(true);
};
async function startTrack(){
 if(music.selectedIndex%2){
  music.selectedIndex--;
  music.onchange();
 }
 try{
  await soundtrack.play();
  waiting=false;
  failures=0;
  syncTrack();
  info.textContent=localTrack?'Playing your file on repeat.':'Now playing '+playlist[index][1];
 }catch(error){
  if(error.name==='AbortError'||!enabled)return;
  if(error.name==='NotAllowedError'){
   waiting=true;
   syncTrack();
   return;
  }
  if(!localTrack&&++failures<playlist.length){
   soundtrack.onended();
   return;
  }
  failures=0;
  enabled=false;
  syncTrack();
  info.textContent='Music unavailable. Try another audio file.';
 }
}
syncTrack();
if(enabled)startTrack();
music.onchange=async()=>{
 clearInterval(loop);
 if(music.selectedIndex%2)setMusic(false);
 if(!music.selectedIndex){await audio?.suspend();return}
 audio??=new AudioContext();await audio.resume();
 const theme=()=>{if(!document.hidden&&music.selectedIndex%2)notes([294,0,370,440,494,440,0,370,330,294,247,0,330,370,247,0])};
 theme();loop=setInterval(theme,4000);
};
captions.onchange=()=>{label.hidden=!captions.selectedIndex};
let prior='';
new MutationObserver(()=>{
 if(captions.selectedIndex&&$('match').classList.contains('active')){
  const zone=ballPos.x>70?'the final third':ballPos.x<30?'the defensive third':'midfield';
  label.textContent='Alex · '+$('commentary').textContent+'   Sam · '+(possession==='loose'?'A loose ball':possession==='home'?homeClub:awayClub)+' in '+zone+'.';
 }
}).observe($('commentary'),{childList:true,characterData:true,subtree:true});
window.addEventListener('of-reset',()=>{split.hidden=true;prior='0,0';label.textContent=''});
setInterval(()=>{
 if(document.hidden||!$('match').classList.contains('active'))return;
 if(!split.hidden){
  if((!spectating26&&!coop)||seconds>=matchDuration)split.hidden=true;
  else {side(0,false);side(480,true)}
 }
 const key=score.join(',');
 if(prior&&prior!==key&&[2,3].includes(music.selectedIndex))notes([196,196,247,294,0,294,247,196],true);
 prior=key;
},66);
const subs=add($('field'),'div');subs.id='bench26';subs.hidden=true;
subs.style.cssText='position:absolute;z-index:27;top:10%;left:50%;transform:translateX(-50%);width:min(52%,320px);background:#0a1425ef;border-radius:12px;text-align:center;overflow:hidden;color:white;pointer-events:none';
let fade,swapFrame;
function hideSubs(){clearTimeout(fade);cancelAnimationFrame(swapFrame);subs.hidden=true}
window.addEventListener('of-reset',hideSubs);
window.addEventListener('of-substitution',({detail:{off,on}})=>{
 hideSubs();subs.replaceChildren();subs.hidden=false;
 const text=add(subs,'div');text.style.cssText='display:flex;justify-content:space-evenly;padding:5px';
 add(text,'strong','OFF  '+off).style.color='#ff887c';
 add(text,'strong','ON  '+on).style.color='#79efb2';
 if(!document.body.classList.contains('of-reduced')){
  const canvas=add(subs,'canvas');canvas.width=640;canvas.height=136;
  canvas.style.cssText='display:block;width:100%;height:auto;margin:0';
  const c=canvas.getContext('2d'),start=performance.now();
  const [shirt,trim]=palette(homeClub,kits.home);
  function walk(x,n,dir,phase){
   c.save();c.translate(x,84-3*Math.abs(Math.sin(phase)));c.scale(dir,1);
   c.lineCap='round';
   function limb(x,y,length,angle,color,width){
    const a=x+Math.sin(angle)*length,b=y+Math.cos(angle)*length;
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();return [a,b];
   }
   for(const foot of [-1,1]){
    const swing=.62*Math.sin(phase)*foot;
    const knee=limb(0,0,18,swing,trim,11);
    const ankle=limb(...knee,18,swing-.55*Math.max(0,foot*Math.cos(phase)),shirt,8);
    limb(...ankle,8,1.65,'#141721',6);
    const elbow=limb(foot*10,-29,17,-swing,shirt,9);
    limb(...elbow,13,.64-swing,'#c18154',6);
   }
   c.fillStyle=shirt;c.fillRect(-13,-37,26,35);
   c.fillStyle='#bc8053';c.beginPath();c.arc(0,-47,11,0,Math.PI*2);c.fill();
   c.fillStyle='#231915';c.beginPath();c.arc(-1,-49,11,Math.PI,Math.PI*2);c.fill();
   c.scale(dir,1);c.textAlign='center';c.font='bold 17px sans-serif';c.fillStyle='#fff';c.strokeStyle='#101421';c.lineWidth=3;
   c.strokeText(n,0,-14);c.fillText(n,0,-14);c.restore();
  }
  function frame(now){
   const t=Math.min(1,(now-start)/2900);
   c.fillStyle='#1a784d';c.fillRect(0,0,640,136);
   c.fillStyle='#263445';c.fillRect(320,0,320,136);
   c.fillStyle='white';c.fillRect(317,0,6,136);
   const a=Math.min(1,t*1.55),b=Math.max(0,(t-.35)/.65);
   walk(80+590*a,off,1,a*25);walk(560-590*b,on,-1,b*25);
   if(t<1)swapFrame=requestAnimationFrame(frame);
  }
  frame(start);
 }
 fade=setTimeout(hideSubs,3200);
});
const family=panel(5,'Family settings & screen time','family26');
add(family,'p','Local controls for this browser. Guest-only mode hides sign-in and private play after reload. Anyone with access to the browser can change these settings. Sign out first on a shared device.');
const guest=choice(family,'Account access',['Standard','Guest only']);
const budget=choice(family,'Daily play reminder',['Off','15 minutes','30 minutes','60 minutes']);
const clock=add(family,'p'),status=add(family,'p');
let minutes=0,used=0,today='',notified=false;
function day(){return new Date().toDateString()}
try{
 guest.selectedIndex=localStorage.getItem('ofFamilyGuest')==='yes'?1:0;
 budget.selectedIndex=Number(localStorage.getItem('ofDailyLimit'))||0;
 const saved=JSON.parse(localStorage.getItem('ofVisible26'));
 if(saved?.day===day()){used=saved.used;notified=saved.notified}
}catch{}
today=day();
minutes=parseInt(budget.value)||0;
button(family,'Save family settings',()=>{
 try{
  localStorage.setItem('ofFamilyGuest',guest.selectedIndex?'yes':'no');
  localStorage.setItem('ofDailyLimit',String(budget.selectedIndex));
  minutes=parseInt(budget.value)||0;notified=false;
  status.textContent='Saved. Reload to apply account access.';
 }catch{status.textContent='Browser storage unavailable.'}
});
const reminder=add(document.body,'button','Daily screen time reached · Dismiss');
reminder.hidden=true;reminder.style.cssText='position:fixed;top:10%;left:10%;z-index:99999';
reminder.onclick=()=>{reminder.hidden=true};
function track(){
 if(day()!==today){today=day();used=0;notified=false}
 if(!document.hidden)used++;
 if(minutes&&used>=minutes*60&&!notified){
  notified=true;(document.fullscreenElement||document.body).append(reminder);reminder.hidden=false;
 }
 if(family.open)clock.textContent='Visible today · '+Math.floor(used/60)+' min '+used%60+' s';
 if(used%10===0)storeTime();
}
function storeTime(){try{localStorage.setItem('ofVisible26',JSON.stringify({day:today,used,notified}))}catch{}}
setInterval(track,1000);window.addEventListener('pagehide',storeTime);

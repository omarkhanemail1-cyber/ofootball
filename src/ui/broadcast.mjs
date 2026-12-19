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
function side(offset,dir){
 ctx.save();ctx.translate(offset,0);ctx.beginPath();ctx.rect(0,0,480,460);ctx.clip();
 ctx.fillStyle='#10352f';ctx.fillRect(0,0,480,460);
 ctx.translate(240,230);
 if(dir)ctx.rotate(Math.PI);
 ctx.fillStyle='#197055';ctx.fillRect(-207,-194,414,388);
 ctx.strokeStyle='#d0f2d9';ctx.lineWidth=2;
 ctx.strokeRect(-207,-194,414,388);ctx.strokeRect(-121,-194,242,104);
 ctx.strokeRect(-54,-194,108,37);ctx.strokeRect(-25,-212,50,18);
 ctx.beginPath();ctx.arc(0,194,55,Math.PI,2*Math.PI);ctx.stroke();
 for(const [i,p] of [...players,ballPos].entries()){
  if(p.dismissed)continue;
  const x=(p.y-50)*4.14,y=((dir?100-p.x:p.x)-25)*7.76;
  if(Math.abs(y)>198)continue;
  ctx.fillStyle=i===22?'white':i<11?'#81dafe':'#ffab86';
  ctx.beginPath();ctx.arc(x,y,i===22?5:10,0,Math.PI*2);ctx.fill();
  if(i!==22){
   ctx.save();ctx.translate(x,y);if(dir)ctx.rotate(Math.PI);
   ctx.fillStyle='#091421';ctx.textAlign='center';ctx.font='bold 11px sans-serif';
   ctx.fillText(bigIdentity(i).number,0,4);ctx.restore();
  }
 }
 ctx.restore();
}
const audioPanel=panel(5,'Broadcast sound & accessibility','sound26');
const captions=choice(audioPanel,'Commentary',['Standard','Two commentators']);
const music=choice(audioPanel,'Audio',['Off','Original theme','Goal chant','Theme and chant']);
add(audioPanel,'p','Original instrumental theme and a two-part stadium refrain. Captions work with audio muted.');
const label=add($('match'),'p');label.hidden=true;label.setAttribute('aria-live','polite');
let audio,loop;
function notes(sequence,chant=false){
 if(!audio||audio.state!=='running')return;
 sequence.forEach((n,i)=>{
  if(!n)return;
  const t=audio.currentTime+i*(chant?.22:.25);
  for(const voice of chant?[.99,1.01,1.5]:[1,.5]){
   const osc=audio.createOscillator(),gain=audio.createGain();
   osc.type=chant?'sine':'triangle';osc.frequency.value=n*voice;
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.028,t+.02);
   gain.gain.exponentialRampToValueAtTime(.0001,t+.32);
   osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.34);
  }
 });
}
music.onchange=async()=>{
 clearInterval(loop);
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
  if(!spectating26||seconds>=matchDuration)split.hidden=true;
  else {side(0,false);side(480,true)}
 }
 const key=score.join(',');
 if(prior&&prior!==key&&music.selectedIndex>=2)notes([196,196,247,294,0,294,247,196],true);
 prior=key;
},66);
const subs=add($('field'),'div');subs.hidden=true;
subs.style.cssText='position:absolute;z-index:27;top:16%;left:25%;width:50%;background:#0a1425eb;text-align:center;overflow:hidden;color:white;pointer-events:none';
let fade;
window.addEventListener('of-reset',()=>{clearTimeout(fade);subs.hidden=true});
window.addEventListener('of-substitution',({detail:{off,on}})=>{
 subs.replaceChildren();subs.hidden=false;clearTimeout(fade);
 for(const [text,color,from,to] of [['OFF  '+off,'#ff887c',0,-100],['ON  '+on,'#79efb2',100,0]]){
  const line=add(subs,'strong',text);line.style.cssText='display:block;padding:5px;color:'+color;
  if(!document.body.classList.contains('of-reduced'))line.animate([{transform:'translateX('+from+'%)'},{transform:'translateX('+to+'%)'}],{duration:1200,fill:'forwards',delay:600});
 }
 fade=setTimeout(()=>subs.hidden=true,3200);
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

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
const key='ofSeason22';
let stored;
try{stored=JSON.parse(localStorage.getItem(key))}catch{}
const state={results:[],heroes:{},managers:{},calls:0,correct:0,goal:null,remind:0,...stored};
const centre=panel(1,'Season records & reminders','records22');
const record=add(centre,'p'),log=add(centre,'ol'),notice=add(centre,'p');
function save(){
 try{if(window.ofGuest)return false;localStorage.setItem(key,JSON.stringify(state))}
 catch{notice.textContent='Storage full or unavailable. Changes last for this session.'}
}
const reminder=choice(centre,'In-game break reminder',['Off','15 minutes','30 minutes','60 minutes']);
reminder.value=state.remind?state.remind+' minutes':'Off';
let deadline;
function schedule(){deadline=Date.now()+state.remind*60000}
schedule();
reminder.onchange=()=>{state.remind=parseInt(reminder.value)||0;schedule();save()};
const alert=add(document.body,'button','Time for a break · Dismiss');
alert.hidden=true;alert.style.cssText='position:fixed;top:10%;left:10%;z-index:99999';
alert.onclick=()=>{alert.hidden=true;schedule()};
setInterval(()=>{
 if(state.remind&&Date.now()>=deadline&&!document.hidden){
  (document.fullscreenElement||document.body).append(alert);alert.hidden=false;
 }
},1000);
const weekly=panel(2,'Goal of the Week','week22');
const week=()=>{
 const now=new Date();
 now.setUTCHours(0,0,0,0);now.setUTCDate(now.getUTCDate()-(now.getUTCDay()+6)%7);
 return now.toISOString().slice(0,10);
};
function records(){
 const r=day16Records;
 record.textContent='Level '+(1+Math.floor(r.xp/100))+' · '+r.xp+' XP · '+r.goals+' scored · '+r.conceded+' conceded since Day 22 · '+r.cleanSheets+' clean sheets';
 log.replaceChildren();
 for(const m of state.results)add(log,'li',m.home+' '+m.homeGoals+'–'+m.awayGoals+' '+m.away+' · '+m.minutes+' min · '+m.shots+' shots · '+m.passes+' passes');
 weekly.replaceChildren(weekly.firstElementChild);
 const g=state.goal;
 if(!g||g.week!==week()){add(weekly,'p','Score a goal to enter. Longest recorded finish wins each week.');return}
 add(weekly,'p',g.name+' · '+g.minute+'′ · '+g.distance+' m · Week of '+g.week);
 ofAddHighlights(weekly,[g]);
}
records();
const careers=panel(3,'Player & manager careers','careers22');
const teams=['Barcelona','Real Madrid','Bayern Munich','Arsenal','Manchester City','Liverpool'];
const club=choice(careers,'Club',teams);
const player=choice(careers,'Player',[]);
const personal=add(careers,'p');
const coach=add(careers,'p');
const plan=choice(careers,'Team Plan',['Balanced','Press','Contain']);
function heroId(){return club.value+'-'+player.value}
function update(){
 const h=state.heroes[heroId()]||{games:0,goals:0,assists:0,xp:0};
 personal.textContent=h.games+' appearances · '+h.goals+' goals · '+h.assists+' assists · '+h.xp+' player XP · +'+Math.min(5,Math.floor(h.xp/25))+' passing and finishing';
 const m=state.managers[club.value]||{games:0,points:0,titles:0};
 coach.textContent='Manager · '+m.games+'/5 fixtures · '+m.points+' points · '+m.titles+' titles. Earn 10 points in five games for a title.';
}
function roster(){
 player.replaceChildren();
 chooseNationalXI(club.value).forEach(p=>player.add(new Option(p.name+' · '+p.position,p.number)));
 update();
}
club.onchange=roster;player.onchange=update;roster();
let fixture;
function play(role){
 const id=heroId(),team=club.value;
 const n=role==='player'?state.heroes[id]?.games:state.managers[team]?.games;
 homeClub=team;awayClub=teams.filter(c=>c!==team)[(n||0)%5];
 teamPlan=plan.value;
 setupKits();startMatch();
 const slot=nationalXI.home.findIndex(p=>p.number===Number(player.value));
 fixture={role,id,team,slot,name:nationalXI.home[slot]?.name};
 if(role==='player'&&slot>=0){
  const amount=Math.min(5,Math.floor((state.heroes[id]?.xp||0)/25)),p=players[slot];
  p.attributes={...p.attributes};
  for(const k of ['PAS','SHO'])p.attributes[k]=Math.min(99,d5Attr(slot,k)+amount);
 }
}
button(careers,'Play player fixture',()=>play('player'));
button(careers,'Play manager fixture',()=>play('manager'));
const referee=panel(0,'Referee career','referee22');
const cases=[
 ['The last defender trips a striker outside the box with an exposed goal and no cover.','Red card','Denial of an obvious goal-scoring opportunity.'],
 ['A teammate receives directly from a throw-in behind all defenders.','Play on','There is no offside directly from a throw-in.'],
 ['A player deliberately handles a cross inside their own box.','Penalty','Deliberate handling in the penalty area.'],
 ['A striker ahead of the ball and second-last defender receives a forward pass in the opponents’ half.','Indirect free kick','An offside player interfered with play.'],
 ['An outfielder recklessly trips an opponent in midfield.','Yellow card','A reckless challenge requires a caution.'],
 ['A defender cleanly intercepts a pass without contact.','Play on','The defender won the ball fairly.']
];
const rank=add(referee,'p'),question=add(referee,'p'),feedback=add(referee,'p');
function caseView(){
 rank.textContent=(state.correct>=25?'International':state.correct>=10?'League':'Academy')+' referee · '+state.correct+'/'+state.calls+' correct';
 question.textContent=cases[state.calls%cases.length][0];
}
for(const label of new Set(cases.map(c=>c[1])))button(referee,label,()=>{
 const [,answer,reason]=cases[state.calls%cases.length];
 state.calls++;state.correct+=Number(label===answer);
 feedback.textContent=(label===answer?'Correct. ':'Decision was '+answer+'. ')+reason;
 save();caseView();
});
caseView();
const hud=$('clock').parentElement;
const minute=add(hud,'span');
minute.id='minute22';
const tactics=button(hud,'Balanced',()=>{
 teamPlan=({Balanced:'Press',Press:'Contain',Contain:'Balanced'})[teamPlan];
 tactics.textContent=teamPlan;
});
tactics.id='plan22';tactics.title='Change Team Plan';
tactics.style.cssText='padding:3px 6px;font-size:11px;min-height:26px';
function clock(){
 minute.textContent=' · '+Math.min(90,Math.floor(90*seconds/matchDuration))+'′ ';
 tactics.textContent=teamPlan;
}
new MutationObserver(clock).observe($('clock'),{childList:true,subtree:true,characterData:true});
window.addEventListener('of-reset',()=>{fixture=null;queueMicrotask(clock)});
window.addEventListener('of-result',({detail:r})=>{
 if(r.homeGoals>r.awayGoals&&$('field').querySelector('canvas[data-stadium]:not([hidden])')&&$('ofQuality').value!=='low'&&!document.body.classList.contains('of-reduced')){
  const celebrate=button(finalScoreCard,'Watch pitch celebration',()=>{
   finalScoreOverlay.style.display='none';
   window.dispatchEvent(new Event('of-victory'));
   const end=button($('field'),'Return to report',finish);
   end.style.cssText='position:absolute;top:15%;left:40%;z-index:111';
   const timer=setTimeout(finish,7500);
   function finish(){
    clearTimeout(timer);end.remove();
    if(!finalScoreOverlay.hidden&&seconds>=matchDuration)finalScoreOverlay.style.display='flex';
    window.removeEventListener('of-reset',finish);
   }
   window.addEventListener('of-reset',finish);
  });
  finalScoreCard.prepend(celebrate);
 }
 state.results.unshift({...r,shots:stats.shots,passes:stats.passes,minutes:Math.round(matchDuration/60)});
 state.results.length=Math.min(30,state.results.length);
 for(const e of ofMatchEvents){
  if(e.type!=='goal'||e.side!=='home'||e.own||!e.clip?.length)continue;
  const distance=Math.round(e.origin
   ?Math.hypot((100-e.origin[0])*1.2,(50-e.origin[1])*.68*pitchRatio)
   :Math.max(...e.clip.slice(-10).map(f=>Math.hypot((100-f.b[0])*1.2,(50-f.b[1])*.68*pitchRatio))));
  if(state.goal?.week!==week()||state.goal.distance<distance)state.goal={...e,clip:e.clip.slice(-35),distance,week:week()};
 }
 if(fixture?.team===r.home){
  const {role,id,slot,team,name}=fixture;
  if(role==='player'&&slot>=0){
   const h=state.heroes[id]??={games:0,goals:0,assists:0,xp:0};
   const a=retiredAwards.find(p=>p.identity?.name===name)?.a||awardRows[slot];
   h.games++;h.goals+=a.goals;h.assists+=a.assists;h.xp+=10+a.goals*5+a.assists*3;
  }else if(role==='manager'){
   const m=state.managers[team]??={games:0,points:0,titles:0};
   m.games++;m.points+=r.homeGoals>r.awayGoals?3:r.homeGoals===r.awayGoals?1:0;
   if(m.games===5){if(m.points>=10)m.titles++;m.games=m.points=0}
  }
  fixture=null;update();
 }
 save();queueMicrotask(records);
});

window.addEventListener('guest-start',()=>{Object.assign(state,{results:[],heroes:{},managers:{},calls:0,correct:0,goal:null});records()});

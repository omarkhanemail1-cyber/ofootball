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
import {create,advance,fixtures} from '../competitions/circuit.mjs';
import {standings} from '../systems/standings.mjs';
const key='ofCircuit26';
let state={news:[],medals:[],leaders:{},division:5,points:0,games:0,street:0,life:0,best:0,season:1};
const freshCircuit=JSON.stringify(state);
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
const box=panel(2,'League seasons & knockout cups','circuit26');
const modes={
 'Nations League · European league':['England','France','Spain','Germany','Italy','Portugal','Netherlands','Belgium'],
 'Europa League · club cup':['Roma','Lille','Aston Villa','Real Betis','Freiburg','Bologna','Nice','Lyon'],
 'Conference League · club cup':['Crystal Palace','Fiorentina','Strasbourg','Mainz 05','Celta Vigo','Rennes','Torino','Brighton'],
 'Women · English league':groups26['eng.w.1'],
 'Women · American league':groups26['usa.nwsl'],
 'Women · European club cup':[...groups26['eng.w.1'].slice(0,4),...groups26['uefa.wchampions']],
 'Women · International cup':groups26['uefa.weuro'],
 'Men · European club cup':['Barcelona','Real Madrid','Liverpool','Arsenal','Bayern Munich','Inter','Paris Saint-Germain','Borussia Dortmund']
};
for(const [label,teams] of Object.entries(LEAGUES)){
 if(teams.length<4||label.startsWith('International')||label.includes('nations'))continue;
 if(!label.startsWith('Women'))modes[label+' · league']=teams;
 modes[label+' · domestic cup']=teams;
}
const mode=choice(box,'Competition',Object.keys(modes)),club=choice(box,'Team',[]);
mode.onchange=()=>{
 club.replaceChildren();
 for(const name of modes[mode.value])club.add(new Option(name,name));
};
mode.value='Women · English league';mode.onchange();
add(box,'p','These are custom competition draws. Play as the home side. Other games are simulated. League standings use points, goal difference and goals scored. Drawn cup games go to a replay.');
const status=add(box,'p'),board=add(box,'ol');
board.style.cssText='max-height:230px;overflow:auto;text-align:left';
let pending=null;
window.addEventListener('of-reset',()=>{pending=null});
function play(id,team,rival){
 homeClub=team;awayClub=rival;setupKits();startMatch();
 pending={id,team,rival};
}
const start=button(box,'Begin competition',()=>{
 const label=mode.value;
 state.run={stars:{},...create(modes[label],club.value,label.endsWith('cup')),label};
 save();
});
const next=button(box,'Play circuit fixture',()=>play('run',...fixtures(state.run)[0]));
const retire=button(box,'Retire from competition',()=>{
 if(confirm('Leave this competition and clear its standings?')){state.run=null;save()}
});
const careers=panel(4,'Division Rivals & survival careers','rivals26');
add(careers,'p','Local challenges against the CPU. Earn 10 points in five games for promotion. Fewer than five means relegation. One Player One Life ends on defeat or a red card for your chosen starter. Their goals and assists carry over between fixtures.');
const summary=add(careers,'p');
const ladder=['Real Madrid','Liverpool','Inter','Chelsea','Celtic','Aberdeen'];
button(careers,'Division Rivals',()=>play('division','Barcelona',ladder[(state.division-1+state.games)%6]));
const survivor=choice(careers,'Barcelona starter',chooseNationalXI('Barcelona').map(p=>p.name));
const survival=add(careers,'p');
button(careers,'One Player One Life',()=>{
 const player=state.hero?.name||survivor.value;
 if(!chooseNationalXI('Barcelona').some(p=>p.name===player)){
  survival.textContent='Restore '+player+' to the starting XI to continue.';return;
 }
 play('life','Barcelona',ladder[5-Math.min(5,state.life)]);
 pending.hero=player;
});

add(careers,'p','Street to Superstar · Score three goals in Street Football to unlock the academy trial, then beat each senior team.');
window.addEventListener('of-street-result',({detail})=>{
 state.street+=detail.goals;save();
});
const trial=button(careers,'Play academy trial',()=>play('trial','Barcelona',ladder[5-state.level]));
state.level??=0;
const desk=panel(1,'News centre & press conferences','news26');
const news=add(desk,'ol'),question=add(desk,'p');
const answers=add(desk,'div');
for(const [line,plan] of [['We’ll protect the back line.','Contain'],['We’ll press higher.','Press'],['We’ll keep our shape.','Balanced']]){
 button(answers,line,()=>{
  teamPlan=plan;state.interview=false;
  headline('Manager · '+line+' Next plan · '+plan);save();
 });
}
const awards=panel(1,'Season awards & trophy room','awards26');
add(awards,'p','Every five completed matches, goals, assists, saves, blocks and tackles decide the Golden Ball. Only played matches count.');
const nominees=add(awards,'ol'),museum=add(awards,'ul');
const podium=add(awards,'section');
podium.setAttribute('aria-live','polite');
const showAwards=button(awards,'Replay awards ceremony',()=>{
 podium.replaceChildren();
 const list=add(podium,'div');
 list.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:10px';
 for(const n of [1,0,2]){
  if(!state.finalists[n])continue;
  const step=add(list,'div',['🥇','🥈','🥉'][n]+' '+state.finalists[n]);
  step.style.cssText='background:#10243a;border-radius:12px;color:white;max-width:200px;padding:14px;border-bottom:solid '+[55,35,20][n]+'px '+['#ffc950','#bfd3ef','#b8784a'][n];
  if(!document.body.classList.contains('of-reduced'))step.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,delay:(2-n)*550,fill:'both'});
 }
 add(podium,'h3',state.podium);
});
function headline(text){state.news.unshift(text);state.news.length=Math.min(state.news.length,12)}
function rank(){return Object.values(state.leaders).sort((a,b)=>b.points-a.points||b.goals-a.goals)}
function record(i,a,identity,leaders=state.leaders){
 const team=i<11?homeClub:awayClub;
 const name=identity.name+' · '+team;
 const row=leaders[name]??={name,goals:0,points:0,saves:0,keeper:i%11===0,clean:0};
 row.goals+=a.goals;row.saves+=a.saves;
 row.points+=a.goals*5+a.assists*3+a.saves*2+a.blocks+a.tackles;
 if(awardRows[i]===a&&row.keeper&&score[i<11?1:0]===0)row.clean++;
}
function medal(text){state.medals.unshift(text);state.medals.length=Math.min(60,state.medals.length)}
function ceremony(){
 const rows=rank(),top=rows[0];
 if(!top)return;
 const boot=rows.slice().sort((a,b)=>b.goals-a.goals)[0];
 const glove=rows.filter(r=>r.keeper).sort((a,b)=>b.clean-a.clean||b.saves-a.saves)[0];
 const prefix='Season '+state.season+' · ';
 if(boot.goals)medal(prefix+'Golden Boot · '+boot.name+' · '+boot.goals);
 if(glove)medal(prefix+'Golden Glove · '+glove.name+' · '+glove.clean+' clean sheets');
 if(top.points){
  state.podium=prefix+'Golden Ball · Player of the Year · '+top.name+' · '+top.points+' pts';
  state.finalists=rows.slice(0,3).map(r=>r.name+' · '+r.points+' pts');
  medal(state.podium);headline(state.podium);
 }
 state.season++;state.leaders={};
}
const warning=add(box,'p');
const activities=panel(3,'Squad chemistry & seasonal fixtures','chem26');
const teams=Object.values(LEAGUES).flat();
const selection=choice(activities,'Club',teams);
selection.value='Barcelona';
const report=add(activities,'p'),coach=add(activities,'p');
state.links??={};
function chemistry(){
 const xi=chooseNationalXI(selection.value);
 const shared=xi.map(p=>state.links[selection.value+' · '+p.name]||0);
 const rating=Math.round(shared.reduce((sum,n)=>sum+Math.min(5,n),0)*100/(5*xi.length));
 report.textContent='Starting XI familiarity · '+rating+'% · Five starts per player fills the meter. No attribute bonus.';
 coach.textContent=rating===100?'Coach · Try a new formation in training.':'Coach · Keep a regular XI to build familiarity. Least experienced · '+xi[shared.indexOf(Math.min(...shared))].name;
}
selection.onchange=chemistry;
activities.ontoggle=()=>{if(activities.open)chemistry()};
const date=new Date(),quarter=Math.floor(date.getMonth()/3);
const seasonName=date.getFullYear()+' · '+['Opening','Spring','Summer','Final'][quarter]+' showcase';
const opponents=['Liverpool','Arsenal','Barcelona','Real Madrid'];
add(activities,'p',seasonName+' · Beat the featured club to collect a commemorative trophy.');
button(activities,'Play seasonal event',()=>play('showcase',selection.value,opponents[quarter]===selection.value?opponents[(quarter+1)%4]:opponents[quarter]));
const lastCup=add(awards,'p');

function save(){
 try{if(window.ofGuest)return false;localStorage.setItem(key,JSON.stringify(state))}catch{warning.textContent='Session only · storage unavailable'}
 render();
}
function render(){
 const s=state.run;
 lastCup.textContent=state.lastCup||'';
 start.hidden=!!s&&!s.done;retire.hidden=next.hidden=!s||s.done;
 board.replaceChildren();
 status.textContent='';
 if(s){
  status.textContent=s.label+' · '+(s.done?(s.winner?'Champion · '+s.winner:'Eliminated'):
   (s.replay?'Replay':'Round '+(s.round+1))+' · '+fixtures(s)[0].join(' v '));
  if(s.cup)for(const m of s.results)add(board,'li',m.home+' '+m.homeGoals+'–'+m.awayGoals+' '+m.away);
  else for(const r of standings(s.field,s.results))add(board,'li',r.team+' · '+r.points+' pts · GD '+r.gd);
 }
 trial.disabled=state.street<3||state.level===6;
 summary.textContent='Division '+state.division+' · '+state.games+'/5 · '+state.points+' pts · Survival '+state.life+' (best '+state.best+') · Street goals '+state.street+' · Academy '+state.level+'/6';
 question.textContent=state.interview?'What will you change for the next game?':'Finish a match for a press conference.';
 answers.hidden=!state.interview;
 news.replaceChildren();state.news.forEach(t=>add(news,'li',t));
 nominees.replaceChildren();rank().slice(0,5).forEach(r=>add(nominees,'li',r.name+' · '+r.points+' pts'));
 museum.replaceChildren();state.medals.forEach(t=>add(museum,'li',t));
 showAwards.disabled=!state.finalists?.length;
 survivor.disabled=!!state.hero;
 if(state.hero)survivor.value=state.hero.name;
 const player=state.hero||state.lastHero;
 survival.textContent=player?((state.hero?'Active · ':'Last run · ')+player.name+' · '+player.goals+' goals · '+player.assists+' assists'):'';
 podium.textContent=state.podium?'🏆 '+state.podium:'';
}
window.addEventListener('of-reset',()=>queueMicrotask(()=>{
 state.starters=nationalXI.home.map(p=>homeClub+' · '+p.name);
}));
window.addEventListener('of-result',({detail:r})=>{
 const p=pending;pending=null;
 const h=r.homeGoals,a=r.awayGoals;
 headline(r.home+' '+h+'–'+a+' '+r.away);state.interview=true;
 awardRows.forEach((row,i)=>record(i,row,bigIdentity(i)));
 retiredAwards.forEach(row=>record(row.i,row.a,row.identity));
 for(const name of state.starters||[])state.links[name]=(state.links[name]||0)+1;
 state.starters=[];
 if(activities.open)chemistry();
 state.played=(state.played||0)+1;
 if(state.played%5===0)ceremony();
 if(p&&p.team===r.home&&p.rival===r.away){
  if(p.id==='run'){
   const s=state.run=advance(state.run,h,a,(x,y)=>Math.max(0,Math.floor(Math.random()*4+(clubStrength(x)-clubStrength(y))/15)));
   s.stars??={};
   awardRows.forEach((row,i)=>record(i,row,bigIdentity(i),s.stars));
   retiredAwards.forEach(row=>record(row.i,row.a,row.identity,s.stars));
   if(s.done){
    const star=Object.values(s.stars).sort((a,b)=>b.points-a.points)[0];
    if(star?.points){
     state.lastCup=s.label+' · Player of the Tournament · '+star.name+' · '+star.points+' pts in played games';
     headline(state.lastCup);
    }
   }
   if(s.winner===s.club)medal(s.label+' · '+s.club);
  }else if(p.id==='showcase'){
   if(h>a&&!state.medals.includes(seasonName))medal(seasonName);
  }else if(p.id==='division'){
   state.points+=h>a?3:h===a?1:0;
   if(++state.games===5){
    if(state.division===1&&state.points>=10)medal('Division 1 champion');
    state.division=Math.max(1,Math.min(5,state.division+(state.points>=10?-1:state.points<5?1:0)));
    state.points=state.games=0;
   }
  }else if(p.id==='life'){
   const index=nationalXI.home.findIndex(q=>q.name===p.hero);
   const stats=index<0?retiredAwards.find(q=>q.identity.name===p.hero)?.a:awardRows[index];
   const hero=state.hero??={name:p.hero,goals:0,assists:0};
   hero.goals+=stats?.goals||0;hero.assists+=stats?.assists||0;
   if(h<a||players[index]?.dismissed){
    state.lastHero=hero;state.hero=null;state.life=0;
   }else state.life++;
   state.best=Math.max(state.best,state.life);
  }else if(p.id==='trial'&&h>a&&++state.level===6)medal('Street to Superstar');
 }
 save();
});
render();

window.addEventListener('guest-start',()=>{state=JSON.parse(freshCircuit);render()});

// A two-leg tie on one device. Each manager controls their own home leg.
{
 const cup=panel(2,'Champions League · Two friends','friendsCup');
 add(cup,'p','Choose different clubs. Each player takes a turn at home against the computer. AI fills the other positions. Highest total over both legs wins.');
 const teams=modes['Men · European club cup'];
 const first=choice(cup,'Player 1',teams),second=choice(cup,'Player 2',teams);
 second.selectedIndex=1;
 const kit1=choice(cup,'Player 1 kit',['home','away']);
 const kit2=choice(cup,'Player 2 kit',['home','away']);kit2.selectedIndex=1;
 const status=add(cup,'output');
 status.setAttribute('aria-live','polite');
 let legs=[],running=false;
 const playLeg=button(cup,'Play first leg',()=>{
  if(first.value===second.value){status.textContent='Choose two different clubs.';return}
  if(legs.length===2){reset();return}
  homeClub=legs.length?second.value:first.value;
  awayClub=legs.length?first.value:second.value;
  setKit('home',legs.length?kit2.value:kit1.value);
  setKit('away',legs.length?kit1.value:kit2.value);
  setupKits();startMatch();running=true;
  first.disabled=second.disabled=true;
 });
 function reset(){
  legs=[];running=false;first.disabled=second.disabled=false;
  status.textContent='';playLeg.textContent='Play first leg';
 }
 button(cup,'Reset tie',reset);
 window.addEventListener('of-reset',()=>{running=false});
 window.addEventListener('of-result',({detail:r})=>{
  if(!running)return;
  running=false;
  legs.push([r.homeGoals,r.awayGoals]);
  const a=legs[0][0]+(legs[1]?.[1]||0),b=legs[0][1]+(legs[1]?.[0]||0);
  status.textContent=first.value+' '+a+'–'+b+' '+second.value+' · '+
    (legs.length===1?'Pass the device to player 2.':a===b?'Draw':(a>b?first.value:second.value)+' wins!');
  playLeg.textContent=legs.length===1?'Play return leg':'New tie';
 });
}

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
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
const box=panel(2,'League seasons & knockout cups','circuit26');
const modes={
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
mode.onchange();
add(box,'p','Play as the home side. Other games are simulated. League standings use points, goal difference and goals scored. Drawn cup games go to a replay.');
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
 state.run={...create(modes[label],club.value,label.endsWith('cup')),label};
 save();
});
const next=button(box,'Play circuit fixture',()=>play('run',...fixtures(state.run)[0]));
const retire=button(box,'Retire from competition',()=>{
 if(confirm('Leave this competition and clear its standings?')){state.run=null;save()}
});
const careers=panel(4,'Division Rivals & survival careers','rivals26');
add(careers,'p','Local challenges against the CPU. Earn 10 points in five games for promotion. Fewer than five means relegation. One Player One Life ends on a loss.');
const summary=add(careers,'p');
const ladder=['Real Madrid','Liverpool','Inter','Chelsea','Celtic','Aberdeen'];
button(careers,'Division Rivals',()=>play('division','Barcelona',ladder[(state.division-1+state.games)%6]));
button(careers,'One Player One Life',()=>play('life','Barcelona',ladder[5-Math.min(5,state.life)]));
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
function headline(text){state.news.unshift(text);state.news.length=Math.min(state.news.length,12)}
function rank(){return Object.values(state.leaders).sort((a,b)=>b.points-a.points||b.goals-a.goals)}
function record(i,a,identity){
 const team=i<11?homeClub:awayClub;
 const name=identity.name+' · '+team;
 const row=state.leaders[name]??={name,goals:0,points:0,saves:0,keeper:i%11===0,clean:0};
 row.goals+=a.goals;row.saves+=a.saves;
 row.points+=a.goals*5+a.assists*3+a.saves*2+a.blocks+a.tackles;
 if(row.keeper&&score[i<11?1:0]===0)row.clean++;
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
  medal(state.podium);headline(state.podium);
 }
 state.season++;state.leaders={};
}
const warning=add(box,'p');
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{warning.textContent='Session only · storage unavailable'}
 render();
}
function render(){
 const s=state.run;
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
 podium.textContent=state.podium?'🏆 '+state.podium:'';
}
window.addEventListener('of-result',({detail:r})=>{
 const p=pending;pending=null;
 const h=r.homeGoals,a=r.awayGoals;
 headline(r.home+' '+h+'–'+a+' '+r.away);state.interview=true;
 awardRows.forEach((row,i)=>record(i,row,bigIdentity(i)));
 retiredAwards.forEach(row=>record(row.i,row.a,row.identity));
 state.played=(state.played||0)+1;
 if(state.played%5===0)ceremony();
 if(p&&p.team===r.home&&p.rival===r.away){
  if(p.id==='run'){
   const s=state.run=advance(state.run,h,a,(x,y)=>Math.max(0,Math.floor(Math.random()*4+(clubStrength(x)-clubStrength(y))/15)));
   if(s.winner===s.club)medal(s.label+' · '+s.club);
  }else if(p.id==='division'){
   state.points+=h>a?3:h===a?1:0;
   if(++state.games===5){
    if(state.division===1&&state.points>=10)medal('Division 1 champion');
    state.division=Math.max(1,Math.min(5,state.division+(state.points>=10?-1:state.points<5?1:0)));
    state.points=state.games=0;
   }
  }else if(p.id==='life'){
   state.life=h<a?0:state.life+1;state.best=Math.max(state.best,state.life);
  }else if(p.id==='trial'&&h>a&&++state.level===6)medal('Street to Superstar');
 }
 save();
});
render();

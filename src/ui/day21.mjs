import {BIG_FIVE as five,canClaimJackpot,JACKPOT} from '../systems/economy.mjs';
import {street} from './street.mjs?v=26';
const $=id=>document.getElementById(id);
function add(p,tag,text=''){
 const el=document.createElement(tag);
 el.textContent=text;
 p.append(el);
 return el;
}
function panel(i,title,id){
 const group=$('ofCategoryArea').children[i],p=add(group,'details');
 group.prepend(p);
 p.className='card';p.id=id;
 add(p,'summary',title);
 return p;
}
function button(p,label,action){
 const b=add(p,'button',label);b.type='button';b.onclick=action;return b;
}
function choose(p,label,options,onchange){
 const select=add(add(p,'label',label+' '),'select');
 options.forEach(x=>select.add(new Option(x,x)));
 select.onchange=()=>onchange(select.value);
 return select;
}
const academy=panel(0,'Street football & shooting targets','street');
street(academy,add,button);
const tactics=panel(4,'Team Plan & fair friendly','gamePlan');
choose(tactics,'Team Plan',['Balanced','Press','Contain'],value=>teamPlan=value);
add(tactics,'p','Press pushes support forward. Contain keeps support deeper. Two runners stay available in the final third.');
const clubs=[...new Set(Object.values(LEAGUES).flat())];
const club=choose(tactics,'Your team',clubs,draw);
club.value='Barcelona';
const fixture=add(tactics,'p');
let opponent;
function draw(){
 const strength=clubStrength(club.value);
 const ranked=clubs.filter(c=>c!==club.value).map(c=>({c,gap:Math.abs(clubStrength(c)-strength)}));
 const best=Math.min(...ranked.map(x=>x.gap));
 const pool=ranked.filter(x=>x.gap===best);
 opponent=pool[Math.floor(Math.random()*pool.length)].c;
 fixture.textContent=club.value+' '+strength+'  vs  '+opponent+' '+clubStrength(opponent)+' · closest CPU opponent';
}
draw();
button(tactics,'Draw again',draw);
button(tactics,'Play friendly',()=>{
 homeClub=club.value;awayClub=opponent;setupKits();show('kits');
});
const key='ofCareer21';
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
const sponsors=['Independent','Harbour Sports','Orbit Athletics','Northline'];

const data={
 sponsor:sponsors.includes(saved.sponsor)?saved.sponsor:sponsors[0],
 badges:five.filter(c=>saved.badges?.includes?.(c)),
 titles:Number.isSafeInteger(saved.titles)?saved.titles:0,
 notices:saved.notices!==false
};
const career=panel(1,'Career, sponsors & Mystery Match','career21');
const wallet=add(career,'p'),stats=add(career,'p'),achievements=add(career,'p');
const warning=add(career,'small');
function persist(){
 try{if(window.ofGuest)return false;localStorage.setItem(key,JSON.stringify(data));}catch{warning.textContent='Career available this session only.';}
}
const offers=choose(career,'Sponsor',sponsors,s=>{data.sponsor=s;persist();render()});
offers.value=data.sponsor;
const notice=add(career,'input');notice.type='checkbox';notice.id='careerNotice';notice.checked=data.notices;
add(career,'label','Show in-game achievement notifications').htmlFor=notice.id;
notice.onchange=()=>{data.notices=notice.checked;persist()};
const contract=add(career,'p');
add(career,'h3','Mystery Match · The Big Five');
add(career,'p','Win a mystery fixture to collect its opponent. Collect all five for the one-time jackpot.');
const badges=add(career,'div');badges.className='fiveCollection';
const drawOdds=add(career,'p');
drawOdds.setAttribute('aria-live','polite');
const chances=add(career,'details');
add(chances,'summary','Free draw odds and rewards');
add(chances,'p','Only the opponent is random. Win to earn exactly one token for that opponent. A draw or loss earns no token. There are no paid packs or extra chances to buy.');
const oddsList=add(chances,'ul');
let mystery=null;
const session=new Set();
const reward=button(career,'Play mystery fixture',()=>{
 const available=five.filter(x=>!data.badges.includes(x));
 if(!available.length)return;
 const rival=available[Math.floor(Math.random()*available.length)];
 awayClub=rival;homeClub=club.value===rival?'Liverpool':club.value;
 setupKits();startMatch();mystery=rival;
});
function render(){
 const r=day16Records;
 wallet.textContent=r.coins.toLocaleString()+' O-Coins   ◉ '+r.tokens.toLocaleString()+' O-Tokens   '+r.gems.toLocaleString()+' Red Gems';
 stats.textContent=r.played+' games · '+r.goals+' goals · '+r.wins+' wins · '+data.titles+' tournament titles';
 const earned=[r.played&&'Debut',r.wins&&'First win',r.cleanSheets&&'Clean sheet',r.mostGoals>=3&&'Three in one match',data.titles&&'Champions'].filter(Boolean);
 achievements.textContent='Career · '+(earned.join(' / ')||'Play your first match')+'   |   Session · '+([...session].join(' / ')||'No awards yet');
 const goal=[null,['goals',10],['wins',5],['cleanSheets',3]][offers.selectedIndex];
 contract.textContent=goal?data.sponsor+' · '+goal[0]+' '+r[goal[0]]+'/'+goal[1]+(r[goal[0]]>=goal[1]?' · Sponsor trophy earned':''):'Select a sponsor for a career target.';
 badges.replaceChildren();
 for(const team of five){
  const owned=data.badges.includes(team);
  const token=add(badges,'span',(owned?'✓ ':'○ ')+team);
  token.className=owned?'collected':'';
 }
 const left=five.length-data.badges.length;
 oddsList.replaceChildren();
 for(const team of five)add(oddsList,'li',team+' · '+(data.badges.includes(team)?'0% · collected':'1 in '+left));

 drawOdds.textContent=left?'Each remaining opponent has a 1 in '+left+' chance. Win to earn that team’s token. No payment or duplicate tokens.':'All five collected. Your jackpot has been awarded.';
 reward.disabled=canClaimJackpot(data.badges);
}
window.addEventListener('of-wallet',render);
window.addEventListener('of-cup-win',()=>{data.titles++;persist();render()});
window.addEventListener('of-reset',()=>{mystery=null});
window.addEventListener('of-result',({detail:r})=>{
 const win=r.homeGoals>r.awayGoals;
 const reward=rewardForMatch?.(win?'win':r.homeGoals===r.awayGoals?'draw':'loss');
 if(reward)add(finalScoreCard,'p','+'+reward+' O-Coins'+(window.ofGuest?' · Guest session only':''));
 session.add('Full time');
 if(win)session.add('Winner');
 if(!r.awayGoals)session.add('Clean sheet');
 if(r.homeGoals>=3)session.add('Three goals');
 if(win&&r.away===mystery&&!data.badges.includes(mystery)){
  data.badges.push(mystery);
  if(canClaimJackpot(data.badges)){
   day16Records.coins+=JACKPOT.coins;day16Records.tokens+=JACKPOT.tokens;day16Records.gems+=JACKPOT.gems;
   session.add('Jackpot');
   jackpotFilm();
  }
  persist();
 }
 mystery=null;
 if(data.notices){
  const awards=add(finalScoreCard,'p',[...session].join(' · '));
  awards.setAttribute('role','status');
  finalScoreCard.prepend(awards);
 }
 if(!awardPanel.hidden){
  const highlight=awardPanel.cloneNode(true);
  highlight.removeAttribute('id');finalScoreCard.prepend(highlight);
 }
 render();
});
render();
const flash=add($('field'),'output');
flash.style.cssText='position:absolute;inset:auto 10% 16%;text-align:center;z-index:110;background:#081c30ed;color:white;border-radius:12px;padding:8px;pointer-events:none';
flash.hidden=true;flash.setAttribute('aria-live','polite');
let timer;
function toast(text){
 clearTimeout(timer);flash.textContent=text;flash.hidden=false;
 timer=setTimeout(()=>flash.hidden=true,4500);
}
const create=panel(2,'Celebration creator','celebrate21');
const preview=add(create,'p');
function refresh(){window.ofGoalMove=pose.value;preview.textContent=pose.value+' · '+chant.value+' '+colour.value;}
const pose=choose(create,'Move',['Victory jump','Arms wide','Team wave','Dance'],refresh);
const chant=choose(create,'Chant',['Vamos!','What a goal!','For the fans!'],refresh);
const colour=choose(create,'Confetti',['🔵🔴','🟡⚫','🟢⚪'],refresh);
refresh();
let last=0;
new MutationObserver(()=>{
 if(score[0]>last&&!training)toast(preview.textContent);
 last=score[0];
}).observe($('score'),{childList:true,subtree:true,characterData:true});
function code(team){
 return ({'Real Madrid':'RMA','Manchester City':'MCI','Manchester United':'MUN'})[team]||team.replace(/[^\p{Letter}]/gu,'').slice(0,3).toUpperCase();
}
const reset=resetMatch;
resetMatch=function(...args){
 const result=reset(...args);
 last=0;flash.hidden=true;
 const a=code(homeClub),b=code(awayClub);
 $('scoreHome').textContent=a;$('scoreAway').textContent=a===b?b.slice(0,2)+'2':b;
 $('scoreHome').title=homeClub;$('scoreAway').title=awayClub;
 if(!training&&day16Records.played<3)toast([
 'Move with WASD or the stick · Pass with J or Pass',
 'Hold Shoot or K to build power, release to shoot',
 'Sprint with '+actionBindings.shift.toUpperCase()+' · Pause with '+actionBindings.p.toUpperCase()+' or Ⅱ'
 ][day16Records.played]);
 return result;
};
document.addEventListener('keydown',e=>{
 if(actionKey(e)==='p'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
  $('match').classList.contains('active')&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){
  e.preventDefault();pauseMatch();
 }
});
// Let players browse features without searching through nested menus.
const directory=document.createElement('details');
directory.className='card';directory.id='playDirectory';
$('ofCategoryArea').before(directory);
add(directory,'summary','Explore the game · all activities');
// Dedicated activity pages from the navigation preview, launched from the index.
const page=add(document.querySelector('main'),'section');
page.id='ofFeaturePage';page.className='screen';
button(page,'← Home',()=>show('home'));
let restore=null;
function openPage(node){
 const marker=document.createComment('activity'),hidden=node.hidden,open=node.open;
 node.before(marker);page.append(node);node.hidden=false;node.open=true;
 restore=()=>{marker.replaceWith(node);node.hidden=hidden;node.open=open;restore=null};
 show(page.id);
}
new MutationObserver(()=>{
 if(restore&&!page.classList.contains('active'))restore();
}).observe(page,{attributes:true,attributeFilter:['class']});
const logo=document.querySelector('header .logo');
logo.tabIndex=0;logo.setAttribute('role','link');logo.title='Home';
logo.onclick=()=>show('home');
logo.onkeydown=e=>{if(e.key==='Enter')logo.click()};
const list=add(directory,'div');list.className='toolbar';
directory.ontoggle=()=>{
 if(!directory.open)return;
 list.replaceChildren();
 for(const node of $('home').querySelectorAll('details')){
  if(node===directory||!node.querySelector('summary'))continue;
  button(list,node.querySelector('summary').textContent,()=>{
   directory.open=false;
   openPage(node);
  });
 }
};

window.addEventListener('guest-start',()=>{session.clear();mystery=null;offers.selectedIndex=0;Object.assign(data,{badges:[],titles:0,sponsor:sponsors[0]});render()});

import {calendarEvents,challenges} from '../systems/events.mjs';
const calendarPanel=panel(1,'Seasonal challenges','eventCards');
const earned=new Set();
const eventGrid=add(calendarPanel,'div');
eventGrid.className='eventGrid';
function showEvents(){
 eventGrid.replaceChildren();
 const now=new Date(),events=calendarEvents(now);
 if(!events.length)add(eventGrid,'p','No active challenge today.');
 for(const name of events){
  const tile=add(eventGrid,'article');
  add(tile,'small',earned.has(name)?'✓ COMPLETE':'MATCH CHALLENGE');
  add(tile,'h3',name);
  add(tile,'p',challenges[name][0]);
  button(tile,name==='World Cup'?'Choose country':'Choose teams',()=>name==='World Cup'?$('ofCupEntry').click():show('leagues'));
 }
}
calendarPanel.addEventListener('toggle',showEvents);
add(calendarPanel,'p','Free challenges for this session. Lunar events follow your device calendar and may vary by region.');
window.addEventListener('of-result',({detail:r})=>{
 for(const name of calendarEvents(new Date())){
  if(challenges[name][1]({...r,national:window.ofCupTeam?.()===r.home}))earned.add(name);
 }
 showEvents();
});
showEvents();

function jackpotFilm(){
 const dialog=add(document.fullscreenElement||document.body,'dialog');
 dialog.className='jackpotFilm';
 const stage=add(dialog,'div');stage.className='tokenStage';
 five.forEach((team,i)=>{
  const badge=add(stage,'span',team.split(' ').map(word=>word[0]).join(''));
  badge.title=team;badge.textContent=['BAR','RMA','BAY','MCI','ARS'][i];
  const angle=i*2*Math.PI/5-Math.PI/2;
  badge.style.setProperty('--x',Math.cos(angle)*98+'px');
  badge.style.setProperty('--y',Math.sin(angle)*98+'px');
 });
 for(const symbol of ['💎','🔑','🎁']){
  const icon=add(stage,'b',symbol);icon.setAttribute('aria-hidden','true');
  if(symbol==='🎁')icon.innerHTML='<svg width="120" height="96" viewBox="0 0 120 96"><path fill="#9a4727" stroke="#ffc954" stroke-width="6" d="M8 42V29Q8 8 29 8H91Q112 8 112 29V42ZM8 48H112V87H8Z"/><path stroke="#edaa2b" stroke-width="9" d="M26 9V86M94 9V86"/><rect x="49" y="35" width="22" height="25" rx="5" fill="#ffe288"/><path stroke="#64251c" stroke-width="5" d="M60 41V54"/></svg>';
 }
 add(dialog,'h2','Big Five complete');
 add(dialog,'p',JACKPOT.coins.toLocaleString()+' O-Coins · '+JACKPOT.tokens.toLocaleString()+' O-Tokens · '+JACKPOT.gems.toLocaleString()+' gems');
 button(dialog,'Close',()=>dialog.close());
 dialog.onclose=()=>dialog.remove();dialog.showModal();
}
const replayPrize=button(career,'Replay Big Five celebration',jackpotFilm);
replayPrize.hidden=!canClaimJackpot(data.badges);
window.addEventListener('of-wallet',()=>replayPrize.hidden=!canClaimJackpot(data.badges));

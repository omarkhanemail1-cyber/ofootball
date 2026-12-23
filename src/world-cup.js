// 48-team tournament with simulated parallel fixtures and a complete knockout bracket.
(()=>{
const groups=[["Mexico","South Africa","Korea Republic","Czechia"],["Canada","Switzerland","Qatar","Bosnia and Herzegovina"],["Brazil","Morocco","Scotland","Haiti"],["USA","Australia","Paraguay","Türkiye"],["Germany","Ecuador","Côte d'Ivoire","Curaçao"],["Netherlands","Japan","Sweden","Tunisia"],["Belgium","IR Iran","Egypt","New Zealand"],["Spain","Uruguay","Saudi Arabia","Cabo Verde"],["France","Senegal","Norway","Iraq"],["Argentina","Austria","Algeria","Jordan"],["Portugal","Colombia","Uzbekistan","Congo DR"],["England","Croatia","Ghana","Panama"]];const countries=groups.flat(),originalDraw=groups.map(g=>g.slice());

// Keep supplied squads intact. Give every other entrant a playable local squad.
const generatedTeams=new Set();
for(const name of countries){
 if(nationalSquad(name).length>=11)continue;
 const roles='GK DF DF DF DF MF MF MF FW FW FW GK DF MF FW DF MF FW'.split(' ');
 const seed=Array.from(name).reduce((sum,c)=>sum+c.codePointAt(0),0);
 const first='Ari Kian Luca Remy Ivo Niko Rio Eden Amir Noah Jules Dani Mika Sami Toni Eli Max Leon'.split(' ');
 const last='Vale Marin Chen Hart Silva Park Noor Diallo Rossi Cruz Costa Bell Khan Cole Kim Shah King Vega Alves Mora Fox'.split(' ');
 officialClubRows[name]=roles.map((role,i)=>
  (i+1)+' '+role+' '+first[(seed+i)%first.length]+' '+last[(seed+i*5)%last.length]).join('|');
 nationalRatings[name]=roles.map((_,i)=>Math.max(60,Math.min(91,rating(name)+(seed+i*3)%7-3-(i>10?4:0))));
 generatedTeams.add(name);
}
let cup=null,contributions=[];
window.addEventListener('of-reset',()=>{contributions=[]});
window.addEventListener('confirmed-goal',({detail})=>{
 if(cup?.playing&&homeClub===cup.team&&detail.side==='home'&&!training)contributions.push(detail);
});
function totalContributions(){
 cup.players??=[];
 for(const goal of contributions){
  for(const [name,stat] of [[goal.scorer,'goals'],[goal.assist,'assists']]){
   if(!name)continue;
   let row=cup.players.find(p=>p.name===name);
   if(!row){row={name,goals:0,assists:0};cup.players.push(row)}
   row[stat]++;
  }
 }
 contributions=[];
}
window.ofCupTeam=()=>cup?.playing?cup.team:null;
const saveKey='ofWorldCup28';
function restoreCup(){
 if(window.ofGuest)return;
 try{
  const saved=JSON.parse(localStorage.getItem(saveKey));
  const {order,state}=saved;
  if(!Array.isArray(order)||order.length!==48||!countries.every(t=>order.includes(t))||
     !countries.includes(state.team)||!Array.isArray(state.history)||!Array.isArray(state.brackets)||
     !Number.isInteger(state.stage)||state.stage< -1||state.stage>4||
     !Number.isInteger(state.day)||state.day<0||state.day>3||
     !countries.every(t=>Number.isInteger(state.table[t].pts)))return;
  const prior=groups.flat();
  groups.forEach((g,i)=>g.splice(0,4,...order.slice(i*4,i*4+4)));
  cup={...state,playing:false};
  try{if(!cup.done&&!fixture()?.includes(cup.team))throw Error()}
  catch{cup=null;groups.forEach((g,i)=>g.splice(0,4,...prior.slice(i*4,i*4+4)))}
 }catch{}
}
window.addEventListener('guest-start',()=>{
 cup=null;next.hidden=true;
 groups.forEach((g,i)=>g.splice(0,4,...originalDraw[i]));
});

const panel=document.createElement('section');panel.id='cup';panel.className='screen';panel.innerHTML='<div class="eyebrow">INTERNATIONAL FOOTBALL</div><h1>World Cup</h1><div id="cupContent" class="card"></div>';document.querySelector('main').append(panel);
document.getElementById('ofCupEntry').onclick=()=>{show('cup');render()};
const next=document.createElement('button');next.textContent='Finish match / view tournament';next.hidden=true;document.querySelector('#match .actions').append(next);
const rounds=['Round of 32','Round of 16','Quarterfinal','Semifinal','Final'];
const schedule=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
function rating(c){return Number(typeof ofTeamRating==='function'?ofTeamRating(c):clubStrength(c))||75;}
function simulate(a,b){const diff=Math.max(-1,Math.min(1,(rating(a)-rating(b))/30));const goals=v=>{let n=0;for(let i=0;i<5;i++)if(Math.random()<Math.max(.08,Math.min(.7,.29+v*.16)))n++;return n;};return [goals(diff),goals(-diff)];}
function record(a,b,g){const x=cup.table[a],y=cup.table[b];x.p++;y.p++;x.gf+=g[0];x.ga+=g[1];y.gf+=g[1];y.ga+=g[0];x.pts+=g[0]>g[1]?3:g[0]===g[1]?1:0;y.pts+=g[1]>g[0]?3:g[0]===g[1]?1:0;}
function rank(a,b){const x=cup.table[a],y=cup.table[b];return y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf||a.localeCompare(b);}
function begin(c){cup={team:c,day:0,stage:-1,table:Object.fromEntries(countries.map(t=>[t,{p:0,gf:0,ga:0,pts:0}])),history:[],brackets:[],done:false,playing:false};render();}
function fixture(){if(cup.stage<0){const g=groups.find(g=>g.includes(cup.team));return schedule[cup.day].map(([a,b])=>[g[a],g[b]]).find(p=>p.includes(cup.team));}return cup.brackets[cup.stage].find(p=>p.teams.includes(cup.team))?.teams;}
function qualify(){const ranked=groups.map(g=>g.slice().sort(rank)),thirds=ranked.map(g=>g[2]).sort(rank).slice(0,8),seeds=[...ranked.map(g=>g[0]),...ranked.map(g=>g[1]),...thirds];// Pair different groups, preferring the lowest remaining seed.
const groupOf=team=>groups.findIndex(g=>g.includes(team));
const partner=new Map();
function assign(i,seen){
 for(let j=31;j>=16;j--){
  if(seen.has(j)||groupOf(seeds[i])===groupOf(seeds[j]))continue;
  seen.add(j);
  if(!partner.has(j)||assign(partner.get(j),seen)){partner.set(j,i);return true}
 }
 return false;
}
for(let i=15;i>=0;i--)if(!assign(i,new Set()))throw Error('Invalid seeded draw');
const pairs=Array(16);
for(const [j,i] of partner)pairs[i]={teams:[seeds[i],seeds[j]]};
cup.brackets.push(pairs);cup.stage=0;if(!seeds.includes(cup.team)){cup.done=true;cup.history.push('Eliminated in group stage.');}}
function resolve(p,g){
 p.score=g.slice();
 if(g[0]===g[1]){
  // Two simulated 15-minute halves. Normal match rewards stay unchanged.
  for(let half=0;half<2;half++)for(let side=0;side<2;side++){
   if(Math.random()<.19)p.score[side]++;
  }
  p.tie='Simulated extra time';
 }
 if(p.score[0]!==p.score[1]){
  p.winner=p.teams[Number(p.score[1]>p.score[0])];return;
 }
 const pens=[0,0];
 for(let round=0;round<5;round++){
  for(let i=0;i<2;i++){
   pens[i]+=Number(Math.random()<.76);
   if(pens[0]>pens[1]+5-round-i||pens[1]>pens[0]+4-round)break;
  }
  if(Math.abs(pens[0]-pens[1])>4-round)break;
 }
 // Sample the decisive sudden-death pair directly, skipping tied pairs.
 if(pens[0]===pens[1])pens[Math.random()<.5?0:1]++;
 p.tie+=' · penalties '+pens.join(' – ');
 p.winner=p.teams[Number(pens[1]>pens[0])];
}
function render(){const el=document.getElementById('cupContent');el.replaceChildren();const add=(tag,t,parent=el)=>{const n=document.createElement(tag);n.textContent=t;parent.append(n);return n};const btn=(t,fn)=>{const b=add('button',t);b.onclick=fn;return b};if(!cup){
 if(!window.ofGuest){
  try{if(localStorage.getItem(saveKey))btn('Resume saved World Cup',()=>{
   restoreCup();
   if(cup)render();else add('p','This save could not be restored.');
  })}catch{}
 }
 const draw=add('details','');add('summary','Custom World Cup draw',draw);
 add('p','Swap two countries or shuffle all 48. Select your team below to begin.',draw);
 const picks=[0,1].map(i=>{
  const field=add('select','',draw);field.setAttribute('aria-label','Draw team '+(i+1));
  countries.forEach(c=>field.add(new Option(c,c)));field.selectedIndex=i;return field;
 });
 function arrange(order){
  groups.forEach((g,i)=>g.splice(0,4,...order.slice(i*4,i*4+4)));
  render();el.querySelector('details').open=true;
 }
 function control(text,fn){const b=add('button',text,draw);b.onclick=fn}
 control('Swap countries',()=>{
  const order=groups.flat(),[i,j]=picks.map(p=>order.indexOf(p.value));
  [order[i],order[j]]=[order[j],order[i]];arrange(order);
 });
 control('Shuffle draw',()=>{
  const order=countries.slice();
  for(let i=47;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  arrange(order);
 });
 control('Restore original draw',()=>arrange(originalDraw.flat()));
 add('p','Choose one of 48 countries. Top two in each group and eight best third-place teams qualify.');groups.forEach((g,i)=>{const d=add('details','');d.open=true;add('summary','Group '+String.fromCharCode(65+i),d);g.forEach(c=>{const b=add('button',c,d);b.onclick=()=>begin(c);});});return;}
if(!window.ofGuest){
 const feedback=add('output','');
 btn('Save tournament',()=>{
  try{
   localStorage.setItem(saveKey,JSON.stringify({order:groups.flat(),state:{...cup,playing:false}}));
   feedback.textContent='Tournament saved on this device.';
  }catch{feedback.textContent='Unable to save on this device.'}
 });
}
if(generatedTeams.has(cup.team))add('p','Fictional squad · generated for this tournament');
add('h2',cup.team+' · '+(cup.done?'Tournament complete':cup.stage<0?'Group match '+(cup.day+1):rounds[cup.stage]));
for(const [i,g] of groups.entries()){const d=add('details','');d.open=g.includes(cup.team);add('summary','Group '+String.fromCharCode(65+i),d);const table=add('table','',d);const row=vals=>{const tr=add('tr','',table);vals.forEach(v=>add('td',String(v),tr));};row(['Team','P','GD','Pts']);g.slice().sort(rank).forEach(t=>{const x=cup.table[t];row([t,x.p,x.gf-x.ga,x.pts]);});}
if(cup.stage>=0){
 const thirds=groups.map(group=>group.slice().sort(rank)[2]).sort(rank);
 const extra=add('details','');add('summary','Third-place ranking · Top eight qualify',extra);
 thirds.forEach((t,i)=>add('p',(i+1)+'. '+t+' · '+cup.table[t].pts+' pts · '+(i<8?'Qualified':'Out'),extra));
}
cup.brackets.forEach((pairs,i)=>{const d=add('details','');d.open=i===cup.stage;add('summary',rounds[i],d);pairs.forEach(p=>add('p',p.teams[0]+' '+(p.score?p.score.join(' – '):'vs')+' '+p.teams[1]+(p.winner?' · '+p.winner+' advances':'')+(p.tie?' · '+p.tie:''),d));});
if(cup.players?.length){
 const leaders=add('details','');add('summary','Goals and assists · '+cup.team,leaders);
 for(const p of cup.players.slice().sort((a,b)=>b.goals-a.goals||b.assists-a.assists)){
  add('p',p.name+' · Goals '+p.goals+' · Assists '+p.assists,leaders);
 }
}
cup.history.forEach(r=>add('p',r));if(cup.done){btn('New tournament',()=>{cup=null;render()});return;}const f=fixture();if(f)btn('Choose lineup & play vs '+f.find(t=>t!==cup.team),()=>{homeClub=cup.team;awayClub=f.find(t=>t!==cup.team);document.getElementById('ofRandomOpponent').hidden=true;setupKits();show('kits');next.hidden=false;contributions=[];cup.playing=true;});btn('Abandon tournament',()=>{cup=null;next.hidden=true;render()});}
next.onclick=()=>{if(!cup?.playing)return;if(seconds<matchDuration){say('Finish the full match before recording the result.');return;}const g=[...score],f=fixture();if(!f||homeClub!==cup.team||!f.includes(awayClub))return;totalContributions();cup.history.push(homeClub+' '+g.join(' – ')+' '+awayClub);
if(cup.stage<0){for(const group of groups)for(const [i,j] of schedule[cup.day]){const a=group[i],b=group[j];record(a,b,a===cup.team?g:b===cup.team?[g[1],g[0]]:simulate(a,b));}cup.day++;if(cup.day===3)qualify();}
else{const pairs=cup.brackets[cup.stage],p=pairs.find(p=>p.teams.includes(cup.team));{resolve(p,p.teams[0]===cup.team?g:[g[1],g[0]]);if(p.tie)cup.history.push(p.teams.join(' vs ')+' · '+p.score.join(' – ')+' · '+p.tie);for(const q of pairs)if(q!==p&&!q.winner)resolve(q,simulate(...q.teams));if(p.winner!==cup.team){cup.done=true;cup.history.push('Eliminated in '+rounds[cup.stage]);}else if(cup.stage===4){cup.done=true;cup.history.push('🏆 WORLD CUP CHAMPIONS!');window.dispatchEvent(new Event('of-cup-win'));}else{const winners=pairs.map(q=>q.winner),nextPairs=[];for(let i=0;i<winners.length;i+=2)nextPairs.push({teams:winners.slice(i,i+2)});cup.brackets.push(nextPairs);cup.stage++;}}}
cup.playing=false;next.hidden=true;show('cup');render();};
const originalShow=show;show=function(id){if(id==='leagues'){if(cup)cup.playing=false;next.hidden=true;document.getElementById('ofRandomOpponent').hidden=false;}originalShow(id);};
})();

window.addEventListener('DOMContentLoaded',()=>{
// Modern 36-club league phase and knockout tournament.
(()=>{
const clubs=["Barcelona","Real Madrid","Atlético Madrid","Arsenal","Liverpool","Manchester City","Chelsea","Bayern Munich","Borussia Dortmund","Bayer Leverkusen","Paris Saint-Germain","Marseille","Monaco","Inter","Juventus","Napoli","Atalanta","Benfica","Sporting CP","PSV","Ajax","Porto","Feyenoord","RB Leipzig","Eintracht Frankfurt","Villarreal","Athletic Club","Newcastle United","Tottenham Hotspur","AC Milan","Roma","Lyon","Celtic","Club Brugge","Galatasaray","Olympiacos"];
let team=null,opponent=null,round=-1,playing=false,finished=false,history=[],table={},day=0,fixtures=[],brackets=[],seeds=[];
const panel=document.createElement("section");panel.id="championsCup";panel.className="screen";document.querySelector("main").append(panel);
const entry=document.createElement("button");entry.className="card";entry.textContent="CHAMPIONS LEAGUE";document.getElementById("ofCupEntry").after(entry);
const finish=document.createElement("button");finish.textContent="Record Champions League result";finish.hidden=true;document.querySelector("#match .actions").append(finish);
const names=["Knockout playoffs","Round of 16","Quarterfinal","Semifinal","Final"];
function begin(c){team=c;round=-1;day=0;finished=false;playing=false;history=[];brackets=[];seeds=[];table=Object.fromEntries(clubs.map(x=>[x,{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}]));const a=clubs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}fixtures=[];for(let k=0;k<8;k++){const pairs=[];for(let i=0;i<18;i++)pairs.push([a[i],a[35-i]]);fixtures.push(pairs);a.splice(1,0,a.pop());}nextOpponent();}
function record(x,y,g){const a=table[x],b=table[y];a.p++;b.p++;a.gf+=g[0];a.ga+=g[1];b.gf+=g[1];b.ga+=g[0];if(g[0]>g[1]){a.w++;b.l++;a.pts+=3;}else if(g[0]<g[1]){b.w++;a.l++;b.pts+=3;}else{a.d++;b.d++;a.pts++;b.pts++;}}
function rank(){return clubs.slice().sort((x,y)=>table[y].pts-table[x].pts||(table[y].gf-table[y].ga)-(table[x].gf-table[x].ga)||table[y].gf-table[x].gf||x.localeCompare(y));}
function sim(x,y){const d=Math.max(-.2,Math.min(.2,((Number(clubStrength(x))||75)-(Number(clubStrength(y))||75))/100));const goals=p=>Array.from({length:5},()=>Math.random()<p?1:0).reduce((a,b)=>a+b,0);return [goals(.3+d),goals(.3-d)];}
function nextOpponent(){const f=round<0?fixtures[day]?.find(p=>p.includes(team)):brackets[round]?.find(p=>p.teams.includes(team))?.teams;opponent=f?.find(t=>t!==team)||null;}
function pairs(a){return Array.from({length:a.length/2},(_,i)=>({teams:[a[i],a[a.length-1-i]]}));}
function resolve(p,g){p.score=g;p.winner=g[0]>g[1]?p.teams[0]:g[1]>g[0]?p.teams[1]:p.teams[Math.random()<.5?0:1];}
function advance(){const ps=brackets[round];if(ps.some(p=>!p.winner))return;const winners=ps.map(p=>p.winner);if(round===4){finished=true;history.push("Champion: "+winners[0]);if(winners[0]===team)window.dispatchEvent(new CustomEvent('of-champion',{detail:team}));return;}round++;brackets[round]=pairs(round===1?[...seeds.slice(0,8),...winners]:winners);if(!brackets[round].some(p=>p.teams.includes(team))){finished=true;history.push("Eliminated");return;}nextOpponent();}
function leagueResult(){for(const [x,y] of fixtures[day])record(x,y,x===team?[...score]:y===team?[score[1],score[0]]:sim(x,y));day++;if(day<8){nextOpponent();return;}seeds=rank();if(seeds.indexOf(team)>=24){finished=true;history.push("Eliminated in league phase");return;}round=0;brackets[0]=pairs(seeds.slice(8,24));if(seeds.indexOf(team)<8){for(const p of brackets[0])resolve(p,sim(...p.teams));advance();}else nextOpponent();}
function render(){panel.replaceChildren();const add=(tag,t,parent=panel)=>{const e=document.createElement(tag);e.textContent=t;parent.append(e);return e};const button=(t,fn)=>{const b=add("button",t);b.onclick=fn;return b};add("h1","Champions League");button("Home",()=>show("home"));if(!team){add("p","36 clubs · eight league matches · top eight advance directly");clubs.forEach(c=>button(c,()=>{begin(c);render()}));return;}add("h2",team+" · "+(finished?"Tournament complete":round<0?"League match "+(day+1)+" / 8":names[round]));history.forEach(h=>add("p",h));const t=add("table","");const row=v=>{const tr=add("tr","",t);v.forEach(x=>add("td",String(x),tr));return tr;};row(["#","Club","P","W","D","L","GD","Pts"]);rank().forEach((c,i)=>{const x=table[c],tr=row([i+1,c,x.p,x.w,x.d,x.l,x.gf-x.ga,x.pts]);tr.style.color=i<8?"#8df0a0":i<24?"#f5d779":"#ff9292";if(c===team)tr.style.fontWeight="bold";});brackets.forEach((ps,i)=>{add("h3",names[i]);ps.forEach(p=>add("p",p.teams.join(p.score?" "+p.score.join(" – ")+" ":" vs ")+(p.winner?" · "+p.winner+" advances":"")));});if(!finished&&opponent){add("p",team+" vs "+opponent);button("Choose kits and lineup",()=>{homeClub=team;awayClub=opponent;league=Object.keys(LEAGUES).find(l=>LEAGUES[l].includes(team))||"";setupKits();playing=true;finish.hidden=false;show("kits")});}button("New tournament",()=>{team=null;playing=false;finish.hidden=true;render()});}
entry.onclick=()=>{show("championsCup");render()};
finish.onclick=()=>{if(!playing||homeClub!==team||awayClub!==opponent||seconds<matchDuration)return;history.push(team+" "+score.join(" – ")+" "+opponent);if(round<0)leagueResult();else{const ps=brackets[round],p=ps.find(p=>p.teams.includes(team));if(score[0]===score[1])history.push("Draw — replay fixture");else{resolve(p,p.teams[0]===team?[...score]:[score[1],score[0]]);for(const q of ps)if(q!==p&&!q.winner)resolve(q,sim(...q.teams));if(p.winner!==team){finished=true;history.push("Eliminated");}else advance();}}playing=false;finish.hidden=true;show("championsCup");render()};
const original=openPreparedKickoff;openPreparedKickoff=function(){if(playing){show("preparedKickoff");document.getElementById("preparedFixture").textContent=team+" vs "+opponent;document.getElementById("preparedLeague").textContent="Champions League";for(const [side,club,kit] of [["Home",team,kits.home],["Away",opponent,kits.away]]){document.getElementById("prepared"+side+"Name").textContent=club;document.getElementById("prepared"+side+"Kit").style.background=kitPattern(club,kit,palette(club,kit));}return;}original();};
})();
});
// Day 2 optional hub features. Favourites stay on this device.
(()=>{
const $=id=>document.getElementById(id);
const clubs=Object.entries(LEAGUES).flatMap(([league,names])=>names.map(name=>({league,name})));
const favorites=new Set(), history=[];
try{for(const id of JSON.parse(localStorage.getItem('ofFavourites26')||'[]'))favorites.add(id)}catch{}
const hub=$('ofExtras');
const make=(tag,text,parent)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
const button=(text,parent,fn)=>{const b=make('button',text,parent);b.type='button';b.onclick=fn;return b};
function choose(c,opponent){show('leagues');league=c.league;homeClub=c.name;awayClub=opponent||LEAGUES[league].find(n=>n!==homeClub)||'All-Stars';setupKits();show('kits')}
const search=$('ofGlobalSearch'),results=$('ofSearchResults'),fav=$('ofFavorites');
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function clubRow(c,parent){const row=make('div','',parent);row.className='toolbar';button(c.name+' · '+c.league,row,()=>choose(c));const key=c.league+'|'+c.name;const star=button(favorites.has(key)?'★ Remove':'☆ Favourite',row,()=>{favorites.has(key)?favorites.delete(key):favorites.add(key);try{localStorage.setItem('ofFavourites26',JSON.stringify([...favorites]))}catch{}renderClubsHub()});star.setAttribute('aria-pressed',String(favorites.has(key)))}
function renderClubsHub(){results.replaceChildren();fav.replaceChildren();const q=normalize(search.value.trim());if(q){const matches=clubs.filter(c=>normalize(c.name+' '+c.league).includes(q));make('p',matches.length+' matches · showing up to 20',results);matches.slice(0,20).forEach(c=>clubRow(c,results))}else make('p','Search any club or league in the current database.',results);const saved=clubs.filter(c=>favorites.has(c.league+'|'+c.name));if(!saved.length)make('p','No favourites yet.',fav);saved.forEach(c=>clubRow(c,fav))}
search.addEventListener('input',renderClubsHub);renderClubsHub();
$('ofClasico').onclick=()=>choose({league:'Spain · La Liga',name:'Barcelona'},'Real Madrid');
let recorded=false,streak=0,best=0,total=0,wins=0,draws=0,losses=0;
let goalsFor=0,goalsAgainst=0,cleanSheets=0,biggest=null,lastMatch=null,playedClubs=new Set(),form=[];
const memoryKey='ofLocalMatchHistory27';
try{
 const data=JSON.parse(localStorage.getItem(memoryKey)||'null');
 if(data && Array.isArray(data.history)&&Array.isArray(data.clubs)&&Array.isArray(data.form)&&
   [data.streak,data.best,data.total,data.wins,data.draws,data.losses,data.goalsFor,data.goalsAgainst,data.cleanSheets].every(n=>Number.isSafeInteger(n)&&n>=0)){
  ({streak,best,total,wins,draws,losses,goalsFor,goalsAgainst,cleanSheets,biggest}=data);
  playedClubs=new Set(data.clubs);form=data.form.slice(-5);history.push(...data.history.slice(-50));
 }
}catch{}
window.addEventListener('guest-start',()=>{
 recorded=false;
 streak=best=total=wins=draws=losses=goalsFor=goalsAgainst=cleanSheets=0;
 biggest=lastMatch=null;
 playedClubs.clear();form.length=history.length=0;
 renderHistory();
});
function rememberResults(){
 if(window.ofGuest)return;
 try{localStorage.setItem(memoryKey,JSON.stringify({streak,best,total,wins,draws,losses,goalsFor,goalsAgainst,cleanSheets,biggest,clubs:[...playedClubs],form,history}))}catch{}
}
function renderHistory(){const el=$('ofHistory');el.replaceChildren();make('p',total+' played · '+wins+' wins · '+draws+' draws · '+losses+' losses',el);make('p','Winning streak: '+streak+' · Best: '+best,el);const stat=$('ofCareerStats');stat.textContent='Goals scored: '+goalsFor+' · Conceded: '+goalsAgainst+' · Clean sheets: '+cleanSheets+' · Win rate: '+(total?Math.round(wins/total*100):0)+'%';const ach=$('ofAchievements');ach.replaceChildren();for(const [label,done] of [['First win',wins>=1],['Hat-trick of wins',best>=3],['Ten goals',goalsFor>=10],['Clean sheet',cleanSheets>=1],['Five matches',total>=5]])make('p',(done?'✓ ':'🔒 ')+label,ach);$('ofForm').textContent=form.join(' · ')||'No results yet';$('ofRecords').textContent='Biggest win: '+(biggest?biggest.label:'None')+' · Clubs used: '+playedClubs.size+' · Goals per match: '+(total?(goalsFor/total).toFixed(1):'0');$('ofChallenges').textContent='Complete a match: '+Math.min(total,1)+'/1 · Score three goals: '+Math.min(goalsFor,3)+'/3 · Win two matches: '+Math.min(wins,2)+'/2';$('ofRematch').disabled=!lastMatch;if(!history.length)make('p','Finish a match to see your result here.',el);history.slice().reverse().forEach(r=>make('p',r,el))}
const reset=resetMatch;resetMatch=function(){recorded=false;return reset.apply(this,arguments)};
window.addEventListener('of-result',()=>{if(recorded)return;recorded=true;total++;if(score[0]>score[1]){wins++;streak++;best=Math.max(best,streak)}else{streak=0;if(score[0]===score[1])draws++;else losses++}lastMatch={home:homeClub,away:awayClub};playedClubs.add(homeClub);form.push(score[0]>score[1]?'W':score[0]===score[1]?'D':'L');if(form.length>5)form.shift();if(score[0]>score[1]&&(!biggest||score[0]-score[1]>biggest.margin))biggest={margin:score[0]-score[1],label:homeClub+' '+score.join(' – ')+' '+awayClub};goalsFor+=score[0];goalsAgainst+=score[1];if(score[1]===0)cleanSheets++;history.push(homeClub+' '+score.join(' – ')+' '+awayClub);if(history.length>50)history.shift();rememberResults();renderHistory();make('p','Full time: '+history[history.length-1],$('ofNotices'));while($('ofNotices').children.length>10)$('ofNotices').firstElementChild.remove()});
renderHistory();
$('ofClearNotices').onclick=()=>$('ofNotices').replaceChildren();
$('ofTheme').onchange=()=>document.body.classList.toggle('of-dark-home',$('ofTheme').value==='dark');
const kitSelect=$('ofKitClub');clubs.forEach(c=>{const o=make('option',c.name,kitSelect);o.value=c.name});kitSelect.value='Barcelona';function preview(){for(const k of ['home','away'])$('ofPreview'+k).style.background=kitPattern(kitSelect.value,k,palette(kitSelect.value,k))}kitSelect.onchange=preview;preview();
const a=$('ofCustomHome'),b=$('ofCustomAway');for(const club of clubs){for(const sel of [a,b]){const o=make('option',club.name+' · '+club.league,sel);o.value=String(clubs.indexOf(club))}}a.value=String(clubs.findIndex(c=>c.name==='Barcelona'));b.value=String(clubs.findIndex(c=>c.name==='Real Madrid'));$('ofCustomPlay').onclick=()=>{const x=clubs[Number(a.value)],y=clubs[Number(b.value)];if(!x||!y||x.name===y.name){$('ofCustomStatus').textContent='Choose two different clubs.';return}$('ofCustomStatus').textContent='';choose(x,y.name)};
$('ofRandomMatch').onclick=()=>{const x=clubs[Math.floor(Math.random()*clubs.length)],pool=clubs.filter(c=>c.name!==x.name),y=pool[Math.floor(Math.random()*pool.length)];choose(x,y.name)};
$('ofRematch').onclick=()=>{if(!lastMatch)return;const x=clubs.find(c=>c.name===lastMatch.home);if(x)choose(x,lastMatch.away);else $('ofCustomStatus').textContent='International rematches are available through World Cup mode.'};
$('ofDatabase').textContent=Object.keys(LEAGUES).length+' leagues · '+clubs.length+' club entries';
$('ofRulesFilter').oninput=()=>{const q=normalize($('ofRulesFilter').value);$('ofRulesResults').replaceChildren();moveData.filter(m=>normalize(m.join(' ')).includes(q)).forEach(m=>make('p',m.join(' — '),$('ofRulesResults')))};$('ofRulesFilter').oninput();
})();

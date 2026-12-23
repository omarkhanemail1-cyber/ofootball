import {standings} from '../systems/standings.mjs';
import {seasonState} from '../competitions/universe.mjs';
import {watchController} from '../input/controller.mjs?v=29';
import {birthdaySelector} from './birthday.mjs';

const $=id=>document.getElementById(id);
const groups=$('ofCategoryArea').children;
function add(parent,tag,text=''){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}
function section(index,title){
  const panel=add(groups[index],'details');
  panel.className='card';
  add(panel,'summary',title);
  return panel;
}
function button(parent,label,click){
  const b=add(parent,'button',label);
  b.type='button';
  b.onclick=click;
  return b;
}
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}
}
function save(key,value){
  try{if(window.ofGuest)return false;localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}
}
const settings=section(5,'Controller guide');
add(settings,'p','Standard controller · left stick or D-pad to move · A pass / switch · B shoot / tackle · X through ball · Y skill · RT sprint · Start pause');
const padReadout=add(settings,'output');
function inspectPad(){
  if(!settings.open || settings.parentElement.hidden || document.hidden)return;
  let pad;
  try{pad=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard');}
  catch{padReadout.value='Controller access unavailable in this browser.';return;}
  padReadout.value=pad
    ? 'Connected · Left stick '+pad.axes.slice(0,2).map(n=>n.toFixed(2)).join(', ')+' · Buttons '+
      (pad.buttons.flatMap((b,i)=>b.pressed?[i]:[]).join(', ')||'released')
    : 'Connect a standard controller and press a button.';
}
settings.addEventListener('toggle',inspectPad);
setInterval(inspectPad,250);
watchController(()=>({
  active:$('match').classList.contains('active') && seconds<matchDuration && !training,
  defending:possession!=='home', paused,
  toggle:pauseMatch, cancel:clearInterruptedInput
}));
const calendar=section(5,'Birthday selector');
add(calendar,'p','Optional · Check a date on this device. Closing the selector clears it. No date is saved or sent.');
birthdaySelector(calendar);

const hub=section(3,'Football Universe · custom leagues');
hub.id='universe';
const names=new Set([...Object.values(LEAGUES).flat(),...Object.keys(ofNationalColors)]);
const countries=add(hub,'details');
add(countries,'summary','Create your own country');
const country=add(countries,'input');
country.placeholder='Fictional country name';
country.maxLength=30;
country.setAttribute('aria-label',country.placeholder);
const color=add(countries,'input');
color.type='color';color.value='#2867bd';color.setAttribute('aria-label','National shirt color');
const kind=add(countries,'select');
kind.setAttribute('aria-label','Team type');
kind.add(new Option('Country','country'));kind.add(new Option('Club','club'));
kind.onchange=()=>{
 country.placeholder='Fictional '+kind.value+' name';
 country.setAttribute('aria-label',country.placeholder);
 createTeam.textContent='Create '+kind.value;
};
const notice=add(countries,'p');
const validName=n=>typeof n==='string' && /^[\p{L}][\p{L} .'-]{1,29}$/u.test(n)
  && !(n in Object.prototype) && !Array.from(names).some(name=>name.toLowerCase()===n.toLowerCase());
const custom=[];
function register(team){
  if(!team || !validName(team.name) || !/^#[a-f0-9]{6}$/i.test(team.color))return;
  const {name,color}=team;
  const trim=day16KitLuminance(color)>.18?'#101729':'#ffffff';
  ofNationalColors[name]=[color,trim,trim,color].map(v=>v.slice(1));
  COLORS[name]=[color,trim];
  const roles=['GK','DF','DF','DF','DF','MF','MF','MF','FW','FW','FW','GK','DF','MF','FW','DF','MF','FW'];
  officialClubRows[name]=roles.map((role,i)=>(i+1)+' '+role+' '+name+' '+(i+1)).join('|');
  nationalRatings[name]=roles.map(()=>80);
  names.add(name);
  custom.push(team);
  const club=team.kind==='club';
  LEAGUES[club?'Custom clubs':'Custom countries']=custom.filter(c=>(c.kind==='club')===club).map(c=>c.name);
}
const stored=read('ofCountries',[]);
if(Array.isArray(stored))stored.forEach(register);
const choices=add(hub,'fieldset');
add(choices,'legend','Choose 2–16 teams');
choices.style.cssText='max-height:220px;overflow:auto;text-align:left';
function choice(name,selected=false){
  const label=add(choices,'label');
  label.style.display='block';
  const check=add(label,'input');
  check.type='checkbox';check.value=name;check.checked=selected;
  label.append(' '+name);
}
Array.from(names).sort().forEach(n=>choice(n));
const createTeam=button(countries,'Create country',()=>{
  const name=country.value.trim();
  if(!validName(name)){notice.textContent='Choose a unique name of 2–30 letters.';return;}
  register({name,color:color.value,kind:kind.value});
  choice(name,true);
  country.value='';
  notice.textContent=name+' selected · '+(save('ofCountries',custom)?'Saved locally':'Session only');
});

let season=read('ofUniverse',null),playing=false;
const message=add(hub,'p');
const table=add(hub,'div');
const play=button(hub,'Play next fixture',()=>{
  const {next}=seasonState(season);
  if(!next)return;
  homeClub=next.home;awayClub=next.away;
  league=Object.keys(LEAGUES).find(k=>LEAGUES[k].includes(homeClub))||'';
  selectBestKits();
  startMatch();playing=true;
});
function render(){
  table.replaceChildren();
  play.hidden=true;
  if(!season)return;
  const {rows,next,total}=seasonState(season);
  add(table,'h3',next?'Fixture '+(season.results.length+1)+' of '+total+' · '+next.home+' vs '+next.away:'Champions · '+rows[0].team);
  const grid=add(table,'table');
  grid.style.width='100%';
  const header=add(grid,'tr');
  for(const col of ['Team','P','GD','Pts'])add(header,'th',col);
  for(const row of rows){
    const tr=add(grid,'tr');
    for(const v of [row.team,row.played,row.gd,row.points])add(tr,'td',v);
  }
  play.hidden=!next;
}
button(hub,'Create league',()=>{
  const teams=Array.from(choices.querySelectorAll(':checked'),c=>c.value);
  const candidate={teams,results:[]};
  try{seasonState(candidate);}catch(e){message.textContent=e.message;return;}
  if(season&&!confirm('Replace the current league and its results?'))return;
  season=candidate;playing=false;
  message.textContent=save('ofUniverse',season)?'Single round robin · control the home team':'Session only';
  render();
});
try{
  if(season&&!season.teams.every(n=>names.has(n)))throw new Error();
  render();
}catch{season=null;render();message.textContent='Saved league unavailable. Create a new league.';}
// Session standings include friendlies. League standings count only scheduled games.
const completed=[];
window.addEventListener('of-result',({detail:r})=>{
  if(r.home!==r.away){
    completed.push(r);
    const teams=[...new Set(completed.flatMap(game=>[game.home,game.away]))];
    const list=$('ofTable');
    list.replaceChildren();
    for(const row of standings(teams,completed)){
      add(list,'p',row.team+' · P '+row.played+' · GD '+row.gd+' · Pts '+row.points);
    }
  }
  $('ofMOTM').textContent=awardPanel.lastElementChild?.textContent||'';
});
window.addEventListener('of-reset',()=>{playing=false;});
window.addEventListener('of-result',({detail:r})=>{
  if(!playing)return;
  playing=false;
  const {next}=seasonState(season);
  if(next?.home!==r.home||next.away!==r.away)return;
  season.results.push(r);
  if(!save('ofUniverse',season))message.textContent='Storage unavailable · session only';
  render();
});

import {classicHub} from './studio.mjs?v=48';
classicHub({section,button,add,read,save,names});

import {accountPanel} from './accounts.mjs?v=43';
accountPanel({section,add,button});

import {leaderboard} from '../systems/leaderboard.mjs';
const leaders=section(1,'Match leaderboard');
add(leaders,'p','Top ten results on this device by goal difference. No names or scores are shared.');
const ranks=add(leaders,'ol');
const rankingKey='ofTopResults';
let bestResults=read(rankingKey,[]);
bestResults=leaderboard(Array.isArray(bestResults)?bestResults:[]);
function displayRanks(){
  ranks.replaceChildren();
  if(!bestResults.length)add(ranks,'li','Finish a match to record a result.');
  for(const row of bestResults)add(ranks,'li','Match '+row.match+' · '+row.scored+' – '+row.conceded);
}
displayRanks();
window.addEventListener('of-result',({detail:r})=>{
  bestResults=leaderboard([...bestResults,{match:day16Records.played+1,scored:r.homeGoals,conceded:r.awayGoals}]);
  save(rankingKey,bestResults);
  displayRanks();
});

import {stadiumBuilder} from './stadium-builder.mjs';
stadiumBuilder({section,add,button,read,save});

import {deviceCheck,matchCheck} from './device-check.mjs?v=29';
matchCheck({section,add,button});
deviceCheck({section,add,button});

window.addEventListener('guest-start',()=>{bestResults=[];season=null;displayRanks();render()});

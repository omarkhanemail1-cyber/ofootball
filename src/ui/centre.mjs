import {coachDesk} from './coach-call.mjs';
import {drills} from './drills.mjs';
import {matchTimeline,reviewMoments,compareGames,reportFor,exercises,localTopic} from '../systems/coach.mjs?v=49';
import {freeKick} from './set-piece.mjs';
import {practice} from './practice.mjs';
import {workshop} from './workshop.mjs';
import {presetList} from '../online/message-policy.mjs';

const $=id=>document.getElementById(id);
const home=$('home'),match=$('match');
function add(parent,tag,text=''){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
function button(parent,text,fn){
 const b=add(parent,'button',text);b.type='button';b.onclick=fn;return b;
}
const guestMemory=new Map();
function read(key){if(window.ofGuest&&!key.startsWith('volume.'))return guestMemory.get(key)??null;try{return localStorage.getItem(key)}catch{return null}}
function save(key,value){if(window.ofGuest&&!key.startsWith('volume.')){guestMemory.set(key,value);return}try{localStorage.setItem(key,value)}catch{}}
const dialog=add(document.body,'dialog');dialog.id='centrePanel';
dialog.setAttribute('aria-labelledby','centreTitle');
function panel(name){
 dialog.replaceChildren();
 const top=add(dialog,'div');top.className='centreTop';
 add(top,'h2',name).id='centreTitle';
 button(top,'Close ×',()=>dialog.close());
 const body=add(dialog,'section');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;return body;
}
function reveal(id,title){
 if(dialog.open)dialog.close();
 const item=$(id)||[...home.querySelectorAll('details')].find(d=>d.firstElementChild?.textContent===title);
 if(!item){
   const body=panel(title);
   add(body,'p','This feature is unavailable. Check family settings and your connection.');return;
 }
 const group=[...$('ofCategoryArea').children].findIndex(n=>n.contains(item));
 if(group>=0&&$('ofCategoryArea').children[group].hidden)document.querySelector('[data-category="'+group+'"]').click();
 for(let n=item;n&&n!==home;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
 item.scrollIntoView({block:'start'});item.querySelector('summary')?.focus({preventScroll:true});
}
const bar=add(home,'nav');bar.id='centreNav';bar.setAttribute('aria-label','Matchday shortcuts');
home.querySelector('.home-top').after(bar);
const feature=home.querySelector('.of-feature-copy');
feature.querySelector('small').textContent='O FOOTBALL   /   MATCHDAY';
feature.querySelector('h1').textContent='KICK OFF';
feature.querySelector('p').textContent='Choose your club and take the pitch.';
const play=feature.querySelector('button');
play.textContent='PLAY   →';play.id='centrePlay';
const entry=$('ofCupEntry');
entry.lastElementChild.textContent='48 nations · Road to the final';
function launch(){
 if(dialog.open)dialog.close();
 const choice=selected();
 if(choice){
  [league,homeClub,awayClub]=choice;
  window.ofPreparedClub=true;setupKits();openPreparedKickoff();
 }else if(window.ofPreparedClub)openPreparedKickoff();else show('leagues');
}
function train(continueTo=launch){
 const container=panel('First touch');
 button(container,'Practice drills',()=>drills({box:panel('Practice drills'),button,add,dialog}));
 button(container,'Free kicks',()=>freeKick({box:panel('Free kick training'),button,add}));
 practice({container,dialog,button,add,complete:()=>{
   save('ofDribbleComplete','1');dialog.close();continueTo();
 },save,read});
}
function firstPlay(){
 if(!read('ofDribbleComplete')&&!read('ofTrainingSeen')){
  save('ofTrainingSeen','yes');train();
 }else launch();
}
play.onclick=firstPlay;
home.querySelector('.of-pair button:last-child').onclick=firstPlay;
window.addEventListener('of-welcome-complete',firstPlay);
button(bar,'AI Coach',coach);
button(bar,'Training',()=>train());
button(bar,'Trades & values',()=>reveal('legendMarket','Legend transfers'));
button(bar,'Safe chat',safe);
button(bar,'Friends · UCL',()=>{
 const area=$('private22');
 if(area&&!window.ofGuest){reveal('private22');area.querySelector('#friendsHub')?.scrollIntoView({block:'center'});return}
 const help=panel('Friends · Champions League');
 add(help,'p','Sign in, then create a private invite or accept a friend’s code. Select Refresh friends, choose Champions League and pick different clubs. Both players can enable football chat.');
 button(help,'Sign in and privacy',openAccount);
 button(help,'Play on one device',()=>reveal('friendsCup'));
});
button(bar,'Controls',guide);
function openAccount(){
 if(!window.ofGuest||authPanel?.textContent.includes('Guest only'))return reveal(null,'Sign in and privacy');
 const body=panel('Leave guest play?');
 add(body,'p','Returning to sign-in ends this guest session. Your guest coins, players and match history will be lost.');
 button(body,'Return to sign-in',()=>location.reload());
 button(body,'Stay in guest mode',()=>dialog.close());
}
const account=button(bar,'Sign in · Google / Email',openAccount);
const authPanel=[...home.querySelectorAll('details')].find(d=>d.firstElementChild?.textContent==='Sign in and privacy');
function syncAuth(){
 const signout=[...authPanel.querySelectorAll('button')].find(b=>b.textContent==='Sign out');
 account.textContent=signout?'Account · Sign out':authPanel.textContent.includes('Guest only')?'Guest only':'Sign in · Google / Email';
 account.title=authPanel.textContent.includes('Google · Setup pending')?'Google setup pending · Use email':account.textContent;
}
if(authPanel){new MutationObserver(syncAuth).observe(authPanel,{childList:true,subtree:true});syncAuth()}
button($('ofCategoryArea').children[4],'Football studio',()=>workshop({panel,button,add,read,save,dialog,reveal}));


const coachHistory=[],results=[];
window.addEventListener('guest-start',()=>{coachHistory.length=results.length=0});
window.addEventListener('of-result',({detail:r})=>{
 results.push({...reportFor(r,stats),timeline:matchTimeline(r,ofMatchEvents)});
});
function coach(){
 const body=panel('O-Coach');
 add(body,'p','Offline tactical assistant · Advice uses your match stats and practice results. No messages leave this device.');
 const log=add(body,'div');log.id='coachFeed';log.setAttribute('role','log');
 const choices=add(body,'div');
 const manager=add(body,'select');
 manager.setAttribute('aria-label','Fictional coach');
 for(const name of ['Mark Ferguson','Mia Cruz'])manager.add(new Option(name));
 let previous=results.at(-1)?.focus||'Passing';
 const modelNote=add(body,'small','Local coaching · Type “why” or “next drill” to follow up.');
 const games=add(body,'details');add(games,'summary','Match reviews · '+results.length);
 for(const game of results.slice().reverse()){
  const number=results.indexOf(game)+1;
  add(games,'h4','Match '+number+' · '+game.title);
  if(game.timeline.length)button(games,'Highlights · Match '+number,()=>respond('Highlights match '+number));
  add(games,'p',game.summary);add(games,'p',game.reason);
  add(games,'p',game.focus+' · '+exercises[game.focus]);
  button(games,'Practice '+game.focus,()=>respond(game.title,game.focus,game));
 }
 const form=add(body,'form'),input=add(form,'input');
 input.placeholder='Ask about tactics, a game or a transfer';
 input.maxLength=150;input.required=true;
 input.setAttribute('aria-label','Ask your coach');
 add(form,'button','Ask');
 const desk=coachDesk({body,dialog,add,button,form,input,manager});
 form.onsubmit=event=>{
  event.preventDefault();
  const text=input.value.trim();
  if(!text)return;
  if(/\bsell\b/i.test(text)||reviewMoments(text,results))respond(text);
  else if(/^(why|how|next drill|what next|tell me more)\b/i.test(text)){
   respond(text,previous);
  }else if(window.LanguageModel){
   input.disabled=true;
   localTopic(text,previous,results.at(-1)?.focus||'Passing').catch(()=>null).then(topic=>{
    if(!body.isConnected||!dialog.open)return;
    if(topic)modelNote.textContent='On-device AI selected a football drill. Try “why” or “next drill”.';
    respond(text,topic);
   }).finally(()=>{input.disabled=false});
  }else respond(text);
  input.value='';
 };
 for(const line of coachHistory)add(log,'p',line);
 const respond=(q,suggestion,review)=>{
   const share=stats.totalTime?Math.round(100*stats.homeTime/stats.totalTime):0;
   const record=day16Records;
   const best=read('ofConeBest');
   const advice={
    'Review my play':!stats.totalTime?'Start with a short pass, then use the wide lanes. I’ll have possession data after you play.':
      'Possession '+share+'% · '+stats.shots+' shots · '+stats.passes+' passes. '+(share<45?'Play two short passes before trying a through ball.':stats.shots<3?'Use the space outside the box to set up a shot.':'Keep creating chances. Vary where you aim across goal.'),
    'Dribbling':(best?'Your best cone run is '+best+' seconds. ':'')+'Release sprint before each turn. Get the ball level with the next gate, then accelerate.',
    'Defending':'Switch to the nearest defender and stay between the ball and goal. Tackle after the attacker takes a heavy touch.',
    'Shooting':'Aim across the keeper. Hold Shoot briefly inside the box, then release. Try curl from the edge of the area.',
    'Transfers':'Your balance is '+record.coins.toLocaleString()+' O-Coins and '+record.tokens.toLocaleString()+' O-Tokens. Compare the trade credit and remaining cost before confirming.'
   };
   let topic=[
    [/formation|shape/i,'Formation'],[/squad|lineup|team/i,'Squad'],
    [/game|history|result/i,'Games'],[/buy|sell|transfer|coin|market/i,'Transfers'],
    [/defen|tackl/i,'Defending'],[/shot|shoot|goal/i,'Shooting'],
    [/dribbl|train|practice/i,'Dribbling'],[/pass/i,'Passing'],[/review|improve/i,'Review my play']
   ].find(([pattern])=>pattern.test(q))?.[1]||suggestion;
   advice.Passing=exercises.Passing;
   if(Object.hasOwn(exercises,topic))previous=topic;
   advice.Formation=manager.selectedIndex?'Try 4-3-3. Keep both wingers wide to stretch their back line.':'Try 4-4-2. Keep two compact lines and press together.';
   advice.Squad=record.signings.length+' legends signed. Build a spine with a keeper, a central defender, a midfielder and a forward.';
   advice.Games=results.slice(-5).reverse().map(g=>g.title+' · '+g.summary+' · '+g.focus).join(' • ')||'Finish a match this session and we’ll review it together.';
   if(topic==='Transfers'){
    const option=$('legendMarket')?.querySelector('select[aria-label="Legend to sign"]')?.selectedOptions[0];
    if(option)advice.Transfers+=' Selected player: '+option.textContent+'. Check the price against your balance, then confirm only if the player fits your squad.';
   }
   if(suggestion&&Object.hasOwn(exercises,suggestion)&&suggestion===topic)
    advice[topic]=(results.at(-1)?.summary||'For your next game')+'. '+exercises[topic];
   if(!review&&/compare|progress|getting better/i.test(q)){
    topic='Compare games';advice[topic]=compareGames(results);
    previous=results.at(-1)?.focus||previous;
   }else if(review||(/^(why|review my play|how did i play|why did i lose)\b/i.test(q)&&results.length)){
    const game=review||results.at(-1);
    previous=game.focus;topic='Review my play';
    advice[topic]=game.title+' · '+game.summary+'. '+game.reason+' '+exercises[game.focus];
   }
   const moments=reviewMoments(q,results);
   const answer=manager.value+' · '+(manager.selectedIndex?'Let’s experiment! ':'Stay focused! ')+(desk.sale(q)||moments||advice[topic]||'Ask me about shooting, defending, formation, training, games or transfers.');
   desk.speak(answer);coachHistory.push(q,answer);
   if(coachHistory.length>40)coachHistory.splice(0,2);
   add(log,'strong',q);add(log,'p',answer);log.scrollTop=log.scrollHeight;
 };
 for(const q of ['Review my play','⚽ Shooting','🛡 Defending','🏃 Training','Formation','Squad','Games','Compare games','Transfers'])button(choices,q,()=>respond(q));
 button(choices,'Start cone drill',()=>train(coach));if(!coachHistory.length)respond('Review my play');
}
function safe(){
 const body=panel('Safe chat');
 add(body,'p','Practice with a local teammate. Only preset phrases are available. No names, links, typing or direct messages.');
 const log=add(body,'div');log.setAttribute('role','log');
 const answers={'nice-pass':'Thanks! Let’s keep moving.','good-game':'Good game!','well-played':'Nice teamwork!'};
 for(const {id,text} of presetList)button(body,text,()=>{log.replaceChildren();add(log,'p','You · '+text);add(log,'p','Practice teammate · '+answers[id])});
 button(body,'Family settings',()=>reveal('family26','Family settings & screen time'));
 button(body,'Match permissions',()=>reveal(null,'Football phrases'));
 add(body,'p','Online phrases stay locked without a permitted match. Only share game information. If someone makes you uncomfortable, leave and tell a trusted adult.');
}
function guide(){
 const body=panel('Controls');
 const table=add(body,'table');
 for(const row of [
  ['Action','Xbox','PlayStation','Switch*','Keys'],
  ['Pass / switch','A','Cross','B','J / Q'],['Shoot / tackle','B','Circle','A','K / Space'],
  ['Skill','Y','Triangle','X','E'],['Through ball','X','Square','Y','L'],['Sprint','RT','R2','ZR','Shift'],['Pause','Menu','Options','+','Pause button']
 ]){
  const tr=add(table,'tr');row.forEach(value=>add(tr,row[0]==='Action'?'th':'td',value));
 }
 add(body,'p','Move with the left stick, direction pad or arrow keys. On touchscreens, drag the left stick and use the action buttons on the right. Pair a mobile gamepad, then press any button.');
 add(body,'p','* Standard browser mapping by physical position. Switch labels can vary with the adapter. Test your layout before playing.');
 button(body,'Test my device',()=>reveal('deviceTest','Device test'));
 button(body,'Measure match performance',()=>reveal('matchCheck','Match performance test'));
 button(body,'Live controller input',()=>reveal(null,'Controller guide'));
 button(body,'Try a drill',()=>train(guide));
}
let context,bank,current,ready,muted=read('ofVoiceOff')==='1',last=0;
const voice=button($('sound26')||$('ofCategoryArea').children[5],'',()=>{
 muted=!muted;save('ofVoiceOff',muted?'1':'0');labelVoice();
 if(muted){current?.stop();window.speechSynthesis?.cancel()}else{unlock();call(8)}
});
function labelVoice(){voice.textContent=muted?'Enable match voice':'Mute match voice';voice.setAttribute('aria-pressed',!muted)}
labelVoice();
function unlock(){
 if(muted&&!effects)return;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state!=='running')context.resume().catch(()=>{});
  ready??=fetch('assets/matchday/calls.json?v=42').then(r=>r.json()).then(lines=>Promise.all(lines.map(b64=>
   context.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)))).then(data=>bank=data).catch(()=>{ready=null});
 }catch{voice.textContent='Commentary unavailable'}
}
for(const event of ['pointerdown','touchend','click','keydown'])window.addEventListener(event,unlock,{capture:true,passive:true});
let serial=0;
async function call(i){
 if(muted||document.hidden)return;
 window.speechSynthesis?.cancel();
 const n=++serial;unlock();await ready;
 if(!bank||muted||n!==serial||context.state!=='running')return;
 current?.stop();current=context.createBufferSource();current.buffer=bank[i];current.connect(channel("Commentary"));current.start();
 last=performance.now();
}
window.addEventListener('match-call',e=>{
 if(!match.classList.contains('active'))return;
 if(e.detail===4||performance.now()-last>2000)call(e.detail);
});
let kickoffs=0;
window.addEventListener('of-reset',()=>{
 late=false;pass=null;
 if(match.classList.contains('active')&&!training)call([8,10,9][kickoffs++%3]);
});
window.addEventListener('goal-replay',()=>call(15));
let pass,late=false;
setInterval(()=>{
 if(!match.classList.contains('active')||paused||training||document.hidden)return;
 if(seconds<matchDuration*.8)late=false;
 if(seconds>2&&seconds<matchDuration&&!goalCelebration&&!muted&&performance.now()-last>11500){
  last=performance.now();
  const attack=possession==='home'?ballPos.x>65:ballPos.x<35;
  const lines=attack?['Oh, this looks dangerous!','Here they come! What a chance!']:
   ['I love the patience here!','Where will the next pass go?','What a battle for the ball!'];
  if(window.speechSynthesis?.getVoices().some(v=>v.localService&&v.lang.startsWith('en'))){
   const line=new SpeechSynthesisUtterance(lines[Math.floor(Math.random()*lines.length)]);
   line.voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));
   line.volume=levels.Commentary/100;line.pitch=attack?1.18:1;line.rate=attack?1.12:1;
   if(!speechSynthesis.speaking)speechSynthesis.speak(line);
  }else if(attack&&possession==='home')call(1);else if(seconds<25)call(9);
 }
 if(!late&&seconds>=matchDuration*.9&&seconds<matchDuration&&score[0]===score[1]&&!goalCelebration){
  late=true;if(performance.now()-last>4000)call(11);
 }
 if(flight!==pass){
  pass=flight;
  if(pass?.kind==='pass'&&performance.now()-last>5500){
   const wide=pass.ty<20||pass.ty>80;
   const pressing=pass.side==='home'?pass.tx>70:pass.tx<30;
   call(pressing&&seconds>matchDuration*.96?12:wide?13:pressing&&pass.side==='home'?1:14);
  }
 }
},180);
function viewport(){
 const v=window.visualViewport;
 match.style.setProperty('--screenH',(v?.height||innerHeight)+'px');
 match.style.setProperty('--screenW',(v?.width||innerWidth)+'px');
}
window.visualViewport?.addEventListener('resize',viewport);
window.addEventListener('resize',viewport);viewport();
new MutationObserver(()=>{
 if(!match.classList.contains('active')&&match.classList.contains('ofPseudoFullscreen'))match.classList.remove('ofPseudoFullscreen');
 document.documentElement.classList.toggle('matchLocked',match.matches('.active.ofPseudoFullscreen'));
}).observe(match,{attributes:true,attributeFilter:['class']});
const theme=$('ofTheme');
if(theme){
 theme.value=read('ofHubTheme')==='red'?'red':'dark';
 theme.dispatchEvent(new Event('change'));
 theme.addEventListener('change',()=>save('ofHubTheme',theme.value));
}
function balance(){
 const wallet=document.querySelector('.of-wallet');
 [...wallet.querySelectorAll('span')].forEach((item,i)=>{
  const value=[day16Records.coins,day16Records.tokens,day16Records.gems||0][i];
  if(item.lastChild?.nodeType===3)item.lastChild.textContent=' '+value.toLocaleString();
 });
 wallet.querySelector('small').textContent='Club wallet';
 wallet.setAttribute('aria-label','Club wallet');
}
balance();window.addEventListener('of-wallet',balance);

// Standalone installs also request landscape through the web app manifest.
const touchScreen=matchMedia('(any-pointer:coarse)');
async function landscape(){
 if(!touchScreen.matches||!screen.orientation?.lock)return;
 try{await screen.orientation.lock('landscape')}catch{/* Portrait stays usable when the OS owns rotation. */}
}
landscape();
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)landscape()});
document.addEventListener('pointerup',landscape,{once:true});
const glyphs=['M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3z M12 7v14','M4 20 19 5 M12 5h7v7 M4 6l3 3 M15 17l3 3','M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v2q0 5 5 5 M17 5h4v2q0 5-5 5 M12 14v6 M7 21h10'];
home.querySelectorAll('.of-side button').forEach((b,i)=>{
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',glyphs[i]);
 svg.append(path);b.prepend(svg);
});

// Match settings share the underlying selectors with the in-game display panel.
function gameSettings(){
 const box=panel('Game settings');
 const option=(id,name,labels)=>{
  const source=$(id),label=add(box,'label',name+' '),menu=add(label,'select');
  for(const opt of source.options)menu.add(new Option(labels[opt.value]||opt.text,opt.value));
  menu.value=source.value;
  menu.onchange=()=>{
   source.value=menu.value;source.dispatchEvent(new Event('change',{bubbles:true}));
   save('match27.'+id,menu.value);
  };
  label.className='gamePref';
 };
 option('ofWeather','Weather',{clear:'Clear sky',rain:'Rain',snow:'Snow'});
 option('ofStadium','Lighting',{classic:'Day',night:'Night · floodlights'});
 option('ofQuality','Graphics',{});
 const audio=button(box,'',()=>{voice.click();audio.textContent=voice.textContent});audio.textContent=voice.textContent;
 const fx=button(box,'',()=>{effects=!effects;save('ofEffectsOff',effects?'0':'1');fx.textContent=fxLabel();applyMix();if(effects)sound('pass')});
 function fxLabel(){return effects?'Mute match effects':'Enable match effects'}
 fx.textContent=fxLabel();
 for(const name of Object.keys(levels)){
  const row=add(box,'label',name);row.className='gamePref';
  const slider=add(row,'input'),value=add(row,'output');
  Object.assign(slider,{type:'range',min:0,max:100,value:levels[name]});
  if(name==='Crowd'&&crowdMuted)slider.value=0;
  slider.setAttribute('aria-label',name+' volume');
  value.textContent=slider.value+'%';
  slider.oninput=()=>{
   if(name==='Crowd'){crowdMuted=false;save('crowdMuted','0')}
   levels[name]=Number(slider.value);value.textContent=slider.value+'%';
   save('volume.'+name,slider.value);applyMix();
  };
 }
 button(box,'Test commentary',()=>call(8));
 button(box,'Test whistle',()=>sound('whistle'));
 button(box,'Done',()=>dialog.close()).classList.add('primary');
}
function applySettings(){
 for(const id of ['ofWeather','ofStadium','ofQuality']){
  const source=$(id),value=read('match27.'+id);
  if(id==='ofQuality'&&!value&&matchMedia('(any-pointer:coarse)').matches)source.value='auto';
  if(value&&Array.from(source.options).some(o=>o.value===value))source.value=value;
  source.dispatchEvent(new Event('change'));
 }
}
window.addEventListener('load',applySettings,{once:true});
if(document.readyState==='complete')applySettings();
const readyPanel=$('preparedKickoff'),setupButton=button(readyPanel,'Game settings',gameSettings);
setupButton.id='gameSettings';readyPanel.querySelector('.split').before(setupButton);
button($('kits'),'Game settings',gameSettings);
for(const [id,back] of [['leagues','home'],['kits','clubs'],['lineup','kits'],['preparedKickoff','lineup']]){
 const screen=$(id);
 const b=button(screen,'← Back',()=>{show(back);window.scrollTo(0,0)});
 b.className='stageBack';screen.prepend(b);
}
const selected=()=>{try{
 const [division,team,rival]=JSON.parse(read('ofSelectedSide'));
 if(LEAGUES[division]?.includes(team))return [division,team,rival];
}catch{}};
function clubLabel(){
 const choice=selected();
 if(choice)feature.querySelector('p').textContent=choice[1]+' · '+choice[0];
}
window.addEventListener('of-club-picked',clubLabel);clubLabel();
const strip=add($('field'),'div');strip.id='liveStrip';
const teamTag=club=>({'Barcelona':'BAR','Real Madrid':'RMA','Manchester United':'MUN','Manchester City':'MCI'}[club]||club.slice(0,3).toUpperCase());
function showScore(){
 if(!match.classList.contains('active'))return;
 const t=Math.min(5400,Math.floor(seconds*5400/matchDuration));
 const time=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
 const text=teamTag(homeClub)+'   '+score[0]+' – '+score[1]+'   '+teamTag(awayClub)+'   |   '+time;
 if(strip.textContent!==text){strip.textContent=text;strip.title=homeClub+' vs '+awayClub}
}
setInterval(showScore,200);
window.addEventListener('of-reset',()=>queueMicrotask(showScore));

let effects=read('ofEffectsOff')!=='1';
const levels={Commentary:100,Effects:85,Crowd:70};
for(const name of Object.keys(levels)){
 const saved=read('volume.'+name);
 if(saved!==null&&Number.isFinite(+saved))levels[name]=Math.max(0,Math.min(100,+saved));
}
const channels=new Map();
let crowdMuted=read('crowdMuted')==='1';
window.addEventListener('of-toggle-crowd',()=>{
 crowdMuted=levels.Crowd>0&&!crowdMuted;
 if(!levels.Crowd){levels.Crowd=70;save('volume.Crowd','70')}
 save('crowdMuted',crowdMuted?'1':'0');applyMix();updateCrowd();
});
function applyMix(){
 window.dispatchEvent(new CustomEvent('of-crowd-state',{detail:!crowdMuted&&levels.Crowd>0}));
 for(const [name,node] of channels){
  const silent=document.hidden||(name==='Crowd'&&crowdMuted)||(name!=='Commentary'&&!effects);
  node.gain.value=silent?0:levels[name]/100;
 }
}
function channel(name){
 if(!channels.has(name)){
  const gain=context.createGain();gain.connect(context.destination);
  channels.set(name,gain);applyMix();
 }
 return channels.get(name);
}
applyMix();
let stands,ambience;
function updateCrowd(){
 const live=context?.state==='running'&&match.classList.contains('active')&&
  !document.hidden&&effects&&!crowdMuted&&levels.Crowd>0&&!training&&!paused&&seconds<matchDuration;
 if(!live){if(stands){stands.stop();stands=null}return}
 if(!stands){
  if(!ambience){
   ambience=context.createBuffer(1,context.sampleRate*4,context.sampleRate);
   const samples=ambience.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.8+.2*Math.sin(i*2*Math.PI/samples.length));
  }
  const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=580;
  const level=context.createGain();level.gain.value=0;
  stands=context.createBufferSource();stands.buffer=ambience;stands.loop=true;
  stands.connect(filter).connect(level).connect(channel('Crowd'));
  stands.start();standsLevel=level;
 }
 const pressure=Math.abs(ballPos.x-50)/50;
 standsLevel.gain.setTargetAtTime(.07+.18*pressure**4,context.currentTime,.25);
}
let standsLevel;
setInterval(updateCrowd,250);
document.addEventListener('visibilitychange',()=>{applyMix();updateCrowd()});
function sound(type){
 if(!effects||document.hidden)return;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state!=='running')context.resume().catch(()=>{});
  const t=context.currentTime;
  const noise=(length,frequency,level,attack)=>{
   const buffer=context.createBuffer(1,Math.floor(context.sampleRate*length),context.sampleRate);
   const samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   const src=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain();
   src.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.75;
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(level,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+length);
   src.connect(filter).connect(g).connect(channel(type==='goal'?'Crowd':'Effects'));src.start(t);
  };
  if(type==='goal'){noise(3.2,670,.45,.25);noise(2.2,1800,.14,.18);return}
  if(type==='tackle'){noise(.43,900,.25,.03);return}
  const whistle=type==='whistle';
  const osc=context.createOscillator(),gain=context.createGain(),length=whistle?.43:.19;
  osc.frequency.setValueAtTime(whistle?2210:190,t);osc.frequency.exponentialRampToValueAtTime(whistle?1880:56,t+length);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(whistle?.055:type==='kick'?.26:.14,t+.012);
  gain.gain.exponentialRampToValueAtTime(.001,t+length);
  osc.connect(gain).connect(channel('Effects'));osc.start(t);osc.stop(t+length);
  if(!whistle)noise(.13,1350,.13,.006);
 }catch{/* Playback can be restricted until a gesture. */}
}
window.addEventListener('match-sound',event=>sound(event.detail));
let scoringClub='';
window.addEventListener('scoring-club',event=>{scoringClub=event.detail});
window.addEventListener('match-call',event=>{if(event.detail!==4)return;
 sound('goal');
 if(!effects||!context||document.hidden)return;
 const signature=Array.from(scoringClub).reduce((n,c)=>(n*31+c.codePointAt(0))%36,0);
 const melodies=[
  [392,494,587,784,0,587,784,988,1175],
  [392,392,587,0,494,587,784,0,784],
  [784,587,494,392,0,494,587,784,988]
 ];
 melodies[signature%3].forEach((hz,i)=>{
  if(!hz)return;
  const tone=context.createOscillator(),gain=context.createGain(),t=context.currentTime+.15*i;
  tone.type='triangle';tone.frequency.value=hz*2**(Math.floor(signature/3)/12);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.15,t+.025);
  gain.gain.exponentialRampToValueAtTime(.001,t+.5);
  tone.connect(gain).connect(channel('Effects'));tone.start(t);tone.stop(t+.52);
 })});
window.addEventListener('of-reset',()=>{if(match.classList.contains('active')&&!training)sound('whistle')});
window.addEventListener('of-champion',event=>{
 const box=panel('Champions');
 add(box,'h2',event.detail);
 const trophy=add(box,'img');trophy.src='assets/matchday/lift.webp';
 trophy.alt='The winning captain raises the gold cup as the team celebrates.';trophy.style.width='100%';
 sound('goal');call(6);
});

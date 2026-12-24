import {footballChat} from './friend-chat.mjs';
// An invitation-only co-op exhibition. The captain simulates the match.
// Peers exchange fixed-size numbers only. No public lobby, wallet or ranking.
const nations=['Spain','Brazil','England','Mexico','France','Germany','Argentina','Portugal'];
const stages=['Group 1','Group 2','Group 3','Round of 32','Round of 16','Quarterfinal','Semifinal','Final'];
const arrows=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
let playing=false;
export function clubPanel({card,id,add,action,rpc,note}){
 const pane=add(card,'div');
 const chat=footballChat({card,id,add,rpc});
 const call=(op,body={})=>rpc(op,{id,...body},'of_club26');
 const control=(label,fn)=>action(pane,label,fn);
 async function refresh(){
  const c=await call('status');
  pane.replaceChildren();
  add(pane,'p','Two-player club · Both players stay online. The captain controls the ball. The friend runs into space on a live tactical map. Unranked, with no wallet rewards.');
  if(c.team===undefined){
   const team=add(pane,'select');team.setAttribute('aria-label','Club nationality');
   nations.forEach((name,i)=>team.add(new Option(name,i)));
   control('Invite to club',async()=>{await call('invite',{team:Number(team.value)});await refresh()});
   return;
  }
  const team=nations[c.team];
  const rival=c.stage===7?'Netherlands':nations[(c.team+c.stage+1)%8];
  const won=c.history.at(-1);
  add(pane,'h4',team+' · '+(c.stage===8?(won[1]>won[2]?'Champions':'Eliminated'):stages[c.stage]+' v '+rival));
  for(const [i,h,a] of c.history)add(pane,'div',stages[i]+' · '+h+'–'+a);
  add(pane,'p','Three group warm-ups, then five knockout rounds. Drawn knockouts are replayed. Refresh the club after your friend joins.');
  control('Refresh club',refresh);
  if(!c.accepted){
   if(c.captain)add(pane,'p','Waiting for friend to accept.');
   else control('Accept club',async()=>{await call('accept');await refresh()});
  }else if(c.stage===8){
   if(c.captain)control('New shared cup',async()=>{await call('reset');await refresh()});
  }else if(c.captain){
   control('Host live cup match',async()=>{
    if(playing)return;
    const {room}=await call('open');
    await session(room,true,team,rival);
   });
  }else if(c.room)control('Join live cup match',()=>session(c.room,false,team,rival));
  else add(pane,'p','Waiting for captain to host.');
  control('Leave club',async()=>{
   if(confirm('End this club and clear its shared progress for both friends?')){
    await call('leave');await refresh();
   }
  });
 }
 control('Pro Clubs · Friends World Cup',refresh);
 const rivals=['Barcelona','Real Madrid','Liverpool','Arsenal','Bayern Munich','Inter','Paris Saint-Germain','Borussia Dortmund'];
 const tie=(op,body={})=>rpc(op,{id,...body},'of_duel29');
 async function duelMenu(){
  const d=await tie('status');
  pane.replaceChildren();
  add(pane,'h4','Champions League · Head to head');
  add(pane,'p','Private exhibition. The host plays at home. The visitor controls the away attack on a live tactical map. AI covers other roles. No rewards or rankings.');
  if(!d.room||(!d.host&&d.away===null)){
   const team=add(pane,'select');team.setAttribute('aria-label','Choose your club');
   rivals.forEach((name,i)=>{if(i!==d.home)team.add(new Option(name,i))});
   control(d.room?'Accept with my club':'Invite to head to head',async()=>{
    await tie(d.room?'accept':'invite',{room:d.room,team:+team.value});await duelMenu();
   });
  }
  if(d.room){
   add(pane,'p',rivals[d.home]+' v '+(rivals[d.away]||'Waiting for a club'));
   if(d.away!==null)control(d.host?'Host head to head':'Join head to head',
    ()=>session(d.room,d.host,rivals[d.home],rivals[d.away],true));
   control('Cancel head to head',async()=>{await tie('stop',{room:d.room});await duelMenu()});
  }
  control('Refresh head to head',duelMenu);
  control('Friends World Cup',refresh);
 }
 control('Champions League · Head to head',duelMenu);
 async function session(room,host,team,rival,duel=false){
  const send=duel?tie:call;
  if(playing)return;
  playing=true;
  let closed=false,started=false,keys=0,tap=0,frame=null,lastKey=0;
  const dialog=add(document.body,'dialog');
  dialog.style.cssText='max-width:94vw;background:#10243b;color:white;border:1px solid #71c7ec;border-radius:16px;text-align:center';
  const title=add(dialog,'p',team+' v '+rival);
  const status=add(dialog,'p',host?'Waiting for friend · refresh the club on the other device.':'Connecting…');
  const exit=add(dialog,'button','Disconnect');exit.type='button';
  exit.onclick=()=>closed=true;
  dialog.oncancel=e=>{e.preventDefault();closed=true};
  dialog.showModal();
  const abort=new AbortController();
  const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:abort.signal});
  let draw;
  if(!host){
   chat.enter(dialog);
   const pitch=add(dialog,'canvas');pitch.tabIndex=-1;pitch.width=720;pitch.height=380;
   pitch.style.cssText='width:min(78vw,690px);height:auto;max-height:50vh;display:block';
   const g=pitch.getContext('2d');
   draw=f=>{
    g.fillStyle='#16634b';g.fillRect(0,0,720,380);
    g.strokeStyle='white';g.strokeRect(10,10,700,360);g.strokeRect(10,110,100,160);g.strokeRect(610,110,100,160);
    g.beginPath();g.moveTo(360,10);g.lineTo(360,370);g.stroke();
    for(let i=0;i<23;i++){
     const x=10+f[2*i]*7,y=10+f[2*i+1]*3.6;
     g.fillStyle=i===22?'white':i===f[49]?'#ffdb43':i<11?'#68ceff':'#ff8c8c';
     g.beginPath();g.arc(x,y,i===22?5:9,0,Math.PI*2);g.fill();
    }
    title.textContent=team+' '+f[46]+'–'+f[47]+' '+rival+' · '+f[48]+'s';
   };
   add(dialog,'p',duel?'Attack left. Arrows steer, / passes and Enter shoots. AI defends.':'You are yellow. Attack right. Arrows move and / calls for the ball.');
   const press=(i,on)=>{
    if(on){keys|=1<<i;tap|=1<<i}else keys&=~(1<<i);
   };
   for(const event of ['keydown','keyup'])listen(window,event,e=>{
    if(e.target.closest?.('.friendChat[open]')&&event==='keydown')return;
    const i=[...arrows,'/',...(duel?['Enter']:[])].indexOf(e.key);if(i<0)return;
    e.preventDefault();if(!e.repeat)press(i,event==='keydown');
   });
   listen(window,'blur',()=>{keys=tap=0});
   for(const [i,label] of ['←','↑','→','↓',...(duel?['Pass','Shoot']:['Call'])].entries()){
    const b=add(dialog,'button',label);b.style.touchAction='none';b.type='button';
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(i,true)};
    b.onlostpointercapture=()=>press(i,false);
   }
  }
  let finished=false;
  try{
   for(let i=0;!closed&&card.isConnected&&i<6000;i++){
    if(host){
     if(started){
      if(!document.getElementById('match').classList.contains('active')||!exhibition26)break;
      frame=[...players,ballPos].flatMap(p=>[p.x,p.y].map(v=>Math.max(0,Math.min(100,Math.round(v)))));
      frame.push(...score,Math.floor(seconds),duel?Math.max(0,awayCarrier):window.ofRunner26.slot());
     }
     const response=await send('frame',{room,data:frame||Array(50).fill(0)});
     if(closed||!card.isConnected)break;
     if(!started&&response.ready){
      dialog.close();homeClub=team;awayClub=rival;setupKits();startMatch();
      exhibition26=true;if(!duel)window.ofRunner26.start();started=true;
      document.getElementById('match').append(exit);
      chat.enter(document.getElementById('match'));
      exit.style.cssText='position:fixed;top:4px;left:4px;z-index:300';
      listen(window,'of-reset',()=>{closed=true});
     }else if(started){
      if(!response.ready)break;
      if(duel)window.visitorControl(response.keys,lastKey);else window.ofRunner26.input(response.keys,!(lastKey&16));lastKey=response.keys;
      if(frame[48]>=matchDuration){
       await send('finish',{room});finished=true;break;
      }
     }
    }else{
     const data=keys|tap;tap=0;
     const response=await send('input',{room,data});
     status.textContent=response.stale?'Waiting for captain…':'Live · unranked';
     if(response.frame)draw(response.frame);
    }
    await new Promise(resolve=>setTimeout(resolve,180));
   }
  }catch{note.textContent='Room closed. Refresh your club for results.'}
  finally{
   chat.leave();playing=false;abort.abort();exit.remove();dialog.remove();
   if(host&&started){if(duel)window.visitorControl(0);else window.ofRunner26.stop();if(exhibition26)show('home')}
   if(!finished)try{await send('stop',{room})}catch{}
   if(card.isConnected)try{await (duel?duelMenu:refresh)()}catch{note.textContent='Session ended. Refresh friends.'}
  }
 }
}

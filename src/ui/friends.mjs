import {clubPanel} from './club-live.mjs?v=50';
const slots=['ofPersonalRecordsV1','ofCareer21','ofMyClub','ofSeason22'];
export function snapshot(store){
 const data={version:1};
 for(const k of slots)data[k]=JSON.parse(store.getItem(k)||'null');
 return data;
}
export function restore(store,data){
 if(data?.version!==1||!data.ofPersonalRecordsV1||!slots.every(k=>Object.hasOwn(data,k)&&
   (data[k]===null||typeof data[k]==='object'&&!Array.isArray(data[k]))))throw Error('Invalid save');
 const prev=snapshot(store);
 function write(source){
  for(const k of slots){
   if(source[k]===null)store.removeItem(k);
   else store.setItem(k,JSON.stringify(source[k]));
  }
 }
 try{write(data)}catch(e){write(prev);throw e}
}
const fixtures=[['Barcelona','Real Madrid'],['Manchester City','Arsenal'],['Brazil','Spain'],['France','Brazil']];
export function privatePlay({auth,base,apikey,controls,add,button}){
 const area=add(controls,'div');
 area.id='private22';
 add(area,'h3','Private cloud save');
 add(area,'p','Manually back up your local wallet, career, squad and results. Restoring replaces these on this device and reloads the game.');
 const note=add(area,'p');
 note.setAttribute('role','status');
 let revision,active,pending;
 async function rpc(op,payload={},endpoint='of_game22'){
  const {data:{session}}=await auth.getSession();
  if(window.ofGuest||!session||!area.isConnected)throw Error();
  const response=await fetch(base+'/rest/v1/rpc/'+endpoint,{
   method:'POST',headers:{apikey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},
   body:JSON.stringify({op,payload}),signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)throw Error();
  return response.json();
 }
 function action(parent,label,fn){
  const b=button(parent,label,async()=>{
   b.disabled=true;
   try{await fn()}catch{note.textContent='Unable to complete. Check your connection and refresh the save or friend list.'}
   finally{b.disabled=false}
  });
  return b;
 }
 const stamp=add(area,'p');
 async function check(){
  const data=await rpc('read');
  revision=data.revision;
  stamp.textContent=revision?'Backup '+revision+' · '+new Date(data.modified).toLocaleString():'No cloud backup yet.';
  return data;
 }
 action(area,'Check backup',check);
 action(area,'Back up now',async()=>{
  if(revision===undefined)await check();
  if(revision&&!confirm('Replace cloud backup '+revision+' with progress on this device?'))return;
  const data=snapshot(localStorage);
  data.ofPersonalRecordsV1=day16Records;
  revision=(await rpc('save',{revision,snapshot:data})).revision;
  stamp.textContent='Saved · version '+revision;
  note.textContent='Backup complete.';
 });
 action(area,'Restore backup',async()=>{
  const data=await check();
  if(data.revision&&confirm('Replace local progress with backup '+data.revision+' and reload?')){
   restore(localStorage,data.snapshot);location.reload();
  }
 });
 add(area,'h3','Friends · Champions League and chat').id='friendsHub';
 add(area,'p','Share your one-use invite privately. After your friend accepts, refresh friends, choose Champions League and select your club. Turn on Football chat together. Separate fixture challenges use the CPU and self-reported scores.');
 const invite=add(area,'input');
 invite.readOnly=true;invite.setAttribute('aria-label','Your invitation');
 action(area,'Create 15-minute invite',async()=>{
  invite.value=(await rpc('invite')).code;invite.select();note.textContent='Invite ready. Share it only with someone you know.';
 });
 action(area,'Copy invite',async()=>{if(!invite.value){note.textContent='Create an invite first.';return}try{await navigator.clipboard.writeText(invite.value);note.textContent='Private invite copied.'}catch{invite.select();note.textContent='Select Copy on your device.'}});
 const code=add(area,'input');
 code.placeholder='Friend invite';code.maxLength=36;
 action(area,'Accept invite',async()=>{
  await rpc('accept',{code:code.value.trim()});code.value='';await refresh();
 });
 add(area,'p','World Cup challenge · each friend plays the same three group fixtures. Compare aggregate goals. Finish in this tab. Mute hides fixture updates. Blocking ends a friendship. Reports store only the two account IDs and time for manual review.');
 const blocked=add(area,'div');
 action(area,'Manage blocks',async()=>{
  const rows=await rpc('blocked');blocked.replaceChildren();
  if(!rows.length)add(blocked,'p','No blocks.');
  for(const {id} of rows)action(blocked,'Unblock '+id.slice(0,8),async()=>{
   await rpc('unblock',{id});blocked.replaceChildren();note.textContent='Unblocked. A new invitation is required.';
  });
 });
 const progress=new Map();
 const filter=add(area,'input');
 filter.type='search';filter.placeholder='Find a friend by nickname';
 filter.setAttribute('aria-label','Search existing friends');
 const aliases=new Map();
 const list=add(area,'div');
 function search(){
  for(const card of list.children)card.hidden=!card.dataset.name?.includes(filter.value.toLowerCase().trim());
 }
 filter.oninput=search;
 action(area,'Refresh friends',refresh);
 const retry=action(area,'Retry score',submit);
 retry.hidden=true;
 async function submit(){
  if(!pending)return;
  await rpc('finish',pending);pending=null;retry.hidden=true;await refresh();
 }
 async function refresh(){
  const rows=await rpc('friends');
  list.replaceChildren();
  if(!rows.length)add(list,'p','No friends added yet.');
  for(const row of rows){
   const {id,challenge}=row;
   const card=add(list,'article');card.className='card';
   const handle='Friend '+id.slice(0,8);
   add(card,'h4',handle);
   const alias=add(card,'input');alias.maxLength=18;alias.placeholder='Private nickname';
   alias.setAttribute('aria-label','Nickname for '+handle);
   alias.value=aliases.get(id)||'';
   alias.oninput=()=>{
    aliases.set(id,alias.value);
    card.dataset.name=(handle+' '+alias.value).toLowerCase();
   };
   alias.oninput();search();
   const command=op=>async()=>{await rpc(op,{id,challenge});await refresh()};
   action(card,'Report friend',async()=>{
    if(confirm('Send the account pair and time for manual review?')){
     await rpc('report',{id});note.textContent='Report recorded.';
    }
   });
   action(card,'Block friend',async()=>{if(confirm('End this friendship and block new invitations?'))await command('block')()});
   action(card,row.muted?'Unmute friend':'Mute friend',command(row.muted?'unmute':'mute'));
   if(row.muted)continue;
   clubPanel({card,id,add,action,rpc,note});
   if(!challenge||row.mine&&row.theirs){
    action(card,'Host fixture',command('host'));
    action(card,'Host World Cup group',command('cup'));
   }
   if(challenge){
    const games=progress.get(challenge)||[];
    const group=['France','Spain','Brazil','Mexico'];
    const [home,away]=row.cup?[group[row.seed%4],group[(row.seed+games.length+1)%4]]:fixtures[row.seed%fixtures.length];
    if(row.cup)add(card,'p',row.mine?'Group complete':'Group match '+(games.length+1)+'/3');
    add(card,'p',home+' vs '+away+' · You '+(row.mine?.join('–')||'—')+' · Friend '+(row.theirs?.join('–')||'—'));
    if(!row.joined){
     if(row.host)add(card,'p','Waiting for your friend. Refresh after they join.');
     else action(card,'Join friend',command('join'));
    }else if(!row.mine)action(card,'Play challenge',()=>{
     if(pending){note.textContent='Retry your previous score first.';return}
     homeClub=home;awayClub=away;setupKits();startMatch();
     active={id,challenge,home,away,cup:row.cup};
    });
   }
   action(card,'Remove friend',async()=>{if(confirm('Remove this friend and fixture?'))await command('remove')()});
  }
 }
 window.addEventListener('of-reset',()=>{active=null});
 window.addEventListener('of-result',async({detail:r})=>{
  if(!area.isConnected||!active||active.home!==r.home||active.away!==r.away)return;
  const {id,challenge,cup}=active;active=null;
  const games=progress.get(challenge)||[];
  games.push([r.homeGoals,r.awayGoals]);
  if(cup&&games.length<3){
   progress.set(challenge,games);
   note.textContent='Group result saved in this tab. Refresh friends for the next match.';
   try{await refresh()}catch{}
   return;
  }
  progress.delete(challenge);
  pending={id,challenge,score:games.reduce(([a,b],[x,y])=>[a+x,b+y],[0,0])};
  try{await submit()}catch{retry.hidden=false;note.textContent='Score pending. Retry before leaving this tab.'}
 });
}

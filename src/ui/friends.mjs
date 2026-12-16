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
 async function rpc(op,payload={}){
  const {data:{session}}=await auth.getSession();
  if(!session||!area.isConnected)throw Error();
  const response=await fetch(base+'/rest/v1/rpc/of_game22',{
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
 add(area,'h3','Friends · fixture challenge');
 add(area,'p','Share a one-use invite privately. Both players play the same fixture against the CPU within 24 hours. Scores are self-reported and unranked.');
 const invite=add(area,'input');
 invite.readOnly=true;invite.setAttribute('aria-label','Your invitation');
 action(area,'Create 15-minute invite',async()=>{
  invite.value=(await rpc('invite')).code;invite.select();
 });
 const code=add(area,'input');
 code.placeholder='Friend invite';code.maxLength=36;
 action(area,'Accept invite',async()=>{
  await rpc('accept',{code:code.value.trim()});code.value='';await refresh();
 });
 const list=add(area,'div');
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
   add(card,'h4','Friend '+id.slice(0,8));
   const command=op=>async()=>{await rpc(op,{id,challenge});await refresh()};
   if(!challenge||row.mine&&row.theirs)action(card,'Host fixture',command('host'));
   if(challenge){
    const [home,away]=fixtures[row.seed%fixtures.length];
    add(card,'p',home+' vs '+away+' · You '+(row.mine?.join('–')||'—')+' · Friend '+(row.theirs?.join('–')||'—'));
    if(!row.joined){
     if(row.host)add(card,'p','Waiting for your friend. Refresh after they join.');
     else action(card,'Join friend',command('join'));
    }else if(!row.mine)action(card,'Play challenge',()=>{
     if(pending){note.textContent='Retry your previous score first.';return}
     homeClub=home;awayClub=away;setupKits();startMatch();
     active={id,challenge,home,away};
    });
   }
   action(card,'Remove friend',async()=>{if(confirm('Remove this friend and fixture?'))await command('remove')()});
  }
 }
 window.addEventListener('of-reset',()=>{active=null});
 window.addEventListener('of-result',async({detail:r})=>{
  if(!active||active.home!==r.home||active.away!==r.away)return;
  pending={id:active.id,challenge:active.challenge,score:[r.homeGoals,r.awayGoals]};active=null;
  try{await submit()}catch{retry.hidden=false;note.textContent='Score pending. Retry before leaving this tab.'}
 });
}

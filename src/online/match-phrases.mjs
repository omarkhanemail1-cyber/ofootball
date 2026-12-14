import {authorizePreset,presetList} from './message-policy.mjs';

// Match membership comes only from a trusted server. No browser-provided
// recipient, match, permission or display name enters the queue.
export function matchPhrases({membership,moderate,now=Date.now}){
 const inbox=new Map(),lastSent=new Map();
 function current(account){
  const match=membership(account);
  if(!match?.id||!match.opponent||match.opponent===account||!(match.ends>now()))return;
  const peer=membership(match.opponent);
  if(peer?.id!==match.id||peer.opponent!==account||!(peer.ends>now()))return;
  for(const side of [match,peer]){
   if(side.blocked!==false||side.muted!==false||side.parentalApproval!==true||side.presetMessages!==true)return;
  }
  return {id:match.id,opponent:match.opponent,sender:match,recipient:peer,blocked:false};
 }
 function prune(){
  for(const [key,value] of inbox)if(value.until<=now())inbox.delete(key);
  for(const [key,time] of lastSent)if(time+2000<=now())lastSent.delete(key);
 }
 return {
  available:account=>!!current(account),
  async send(account,id,active){
   prune();
   const first=current(account);
   if(!first||lastSent.has(account))return false;
   const result=await authorizePreset(id,()=>first,moderate);
   const next=current(account);
   if(!result.ok||!active()||next?.id!==first.id||next.opponent!==first.opponent||lastSent.has(account))return false;
   lastSent.set(account,now());
   // Only the most recent phrase is needed on screen.
   inbox.set(next.opponent,{id,match:next.id,from:account,until:now()+10000});
   return true;
  },
  read(account){
   prune();
   const message=inbox.get(account);
   inbox.delete(account);
   const peer=current(account);
   if(!message||peer?.id!==message.match||peer.opponent!==message.from)return null;
   return presetList.find(p=>p.id===message.id)?.text??null;
  }
 };
}

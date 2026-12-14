import {presetList} from '../online/message-policy.mjs';
export async function accountPanel({section,add,button}){
  const panel=section(1,'Sign in and privacy');
  const status=add(panel,'p','Guest mode · progress stays on this device.');
  const info=add(panel,'p','No public profile or free-text chat. Sign-in does not sync local saves.');
  const phrases=add(panel,'details');
  add(phrases,'summary','Football phrases');
  const response=add(phrases,'output');
  const controls=presetList.map(({id,text})=>button(phrases,text,async()=>{
    try{
      if(!(await fetch('/api/preset',{method:'POST',body:id})).ok)throw Error();
      response.textContent='Sent';
    }catch{response.textContent='Message unavailable for privacy reasons.';}
  }));
  for(const b of controls)b.disabled=true;
  response.textContent='Sending is off until a permitted match is connected.';
  try{
    const r=await fetch('/api/session',{cache:'no-store'});
    if(!r.ok)throw Error();
    const {signedIn,providers,presets}=await r.json();
    if(!providers?.length)throw Error();
    if(signedIn){
      status.textContent='Signed in with '+(signedIn==='apple'?'Apple':'Google');
      button(panel,'Sign out',async()=>{
        try{
          if(!(await fetch('/api/logout',{method:'POST'})).ok)throw Error();
          location.reload();
        }catch{status.textContent='Sign-out failed. Try again.';}
      });
      if(presets===true){
        response.textContent='Choose a preset phrase';
        for(const b of controls)b.disabled=false;
      }
    }else for(const provider of ['google','apple']){
      if(providers.includes(provider))button(panel,'Sign in with '+(provider==='apple'?'Apple':'Google'),()=>{
        location.assign('/api/login/'+provider);
      });
    }
  }catch{info.append(' Account service unavailable.');}
}

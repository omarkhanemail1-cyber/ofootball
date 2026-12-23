const names={apple:'Apple',google:'Google',facebook:'Facebook',instagram:'Instagram (professional)'};
import {presetList} from '../online/message-policy.mjs';
export async function accountPanel({section,add,button}){
  const panel=section(1,'Sign in and privacy');
  const status=add(panel,'p','Guest mode · progress stays on this device.');
  try{if(localStorage.getItem('ofFamilyGuest')==='yes'){status.textContent='Guest only · change account access in Family settings.';return}}catch{}
  const info=add(panel,'p','No public profile or free-text chat. Cloud backups are manual.');
  const url=new URL(location.href);
  const result=url.searchParams.get('signin');
  if(result==='cancelled'||result==='failed'){
    url.searchParams.delete('signin');
    history.replaceState(history.state,'',url);
    const notice=add(panel,'p',result==='cancelled'?'Sign-in cancelled. You can continue as a guest.':'Sign-in unavailable. Try again or continue as a guest.');
    notice.setAttribute('role','status');
    if(panel.parentElement.hidden)document.querySelector('[data-category="1"]').click();
    panel.open=true;
  }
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
    if(location.hostname==='omarkhanemail1-cyber.github.io')throw Error();
    const r=await fetch('/api/session',{cache:'no-store'});
    if(!r.ok)throw Error();
    const {signedIn,providers}=await r.json();
    if(!providers?.length)throw Error();
    if(signedIn){
      status.textContent='Signed in with '+names[signedIn];
      button(panel,'Sign out',async()=>{
        try{
          if(!(await fetch('/api/logout',{method:'POST'})).ok)throw Error();
          location.reload();
        }catch{status.textContent='Sign-out failed. Try again.';}
      });
      const received=add(phrases,'output');
      received.setAttribute('aria-live','polite');
      let timer,version=0;
      async function receive(epoch){
        try{
          const r=await fetch('/api/inbox',{method:'POST'});
          if(!r.ok)throw Error();
          const {text}=await r.json();
          if(epoch!==version)return;
          if(controls[0].disabled)response.textContent='Choose a preset phrase';
          for(const b of controls)b.disabled=false;
          if(presetList.some(p=>p.text===text))received.textContent=text;
          timer=setTimeout(()=>receive(epoch),1500);
        }catch{
          if(epoch!==version)return;
          for(const b of controls)b.disabled=true;
          received.textContent='';
          response.textContent='No permitted match. Reopen to check again.';
        }
      }
      function refresh(){
        clearTimeout(timer);
        version++;
        received.textContent='';
        for(const b of controls)b.disabled=true;
        if(panel.open&&phrases.open&&!document.hidden)receive(version);
      }
      panel.addEventListener('toggle',refresh);
      phrases.addEventListener('toggle',refresh);
      document.addEventListener('visibilitychange',refresh);
      refresh();
    }else for(const provider of Object.keys(names)){
      if(providers.includes(provider))button(panel,'Sign in with '+names[provider],()=>{
        location.assign('/api/login/'+provider);
      });
    }
  }catch{
    try{
      const {cloudAccount}=await import('./cloud-account.mjs?v=50');
      await cloudAccount({panel,status,add,button});
    }catch{
      const note=panel.querySelector('#ofCloudLogin p')||info;
      note.textContent='Account service unavailable. Guest play is still available.';
    }
  }
}

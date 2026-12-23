import {privatePlay} from './friends.mjs?v=50';
import {GoTrueClient} from '../../assets/vendor/auth.mjs';

const base='https://aargjpbariyrboeqalrm.supabase.co';
// Public browser identifier. Never use a secret or service role key here.
const apikey='sb_publishable_35eY8cW6f9kv16Qq3fx1vA_Ih2zQBhs';
const redirectTo=new URL('./',location.href).href;
const labels={google:'Google',apple:'Apple',facebook:'Facebook',instagram:'Instagram (professional)'};
const pending='of.auth.pending',igKey='of.instagram.session';

async function instagram(body){
 const r=await fetch(base+'/functions/v1/of-instagram',{method:'POST',body:JSON.stringify(body),
  headers:{'Content-Type':'application/json',apikey},signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error();
 return r.json();
}

export async function cloudAccount({panel,status,add,button}){
 const box=add(panel,'div');
 box.id='ofCloudLogin';
 const note=add(box,'p','Connecting to Supabase…');
 note.setAttribute('role','status');
 const controls=add(box,'div');
 const auth=new GoTrueClient({url:base+'/auth/v1',headers:{apikey},storage:sessionStorage,
   storageKey:'of.auth.session',flowType:'pkce',detectSessionInUrl:false,autoRefreshToken:true});
 const url=new URL(location.href);
 const code=url.searchParams.get('code');
 let attempt;
 try{attempt=JSON.parse(sessionStorage.getItem(pending));}catch{sessionStorage.removeItem(pending);}
 let message='';
 if(attempt&&(code||url.searchParams.has('error'))){
  sessionStorage.removeItem(pending);
  history.replaceState(history.state,'',location.pathname);
  if(panel.parentElement.hidden)document.querySelector('[data-category="1"]').click();
  panel.open=true;
  try{
   if(!code||Date.now()-attempt.time>600000)throw Error();
   if(attempt.provider==='instagram'){
    if(!attempt.state||attempt.state!==url.searchParams.get('state'))throw Error();
    const {session}=await instagram({code});
    if(!session)throw Error();
    sessionStorage.setItem(igKey,session);
   }else{
    const {error}=await auth.exchangeCodeForSession(code);
    if(error)throw error;
   }
  }catch{message='Sign-in cancelled or expired. Try again. ';}
 }

 function signed(name,ig=false,session){
  if(window.ofGuest)return;
  if(session?.user?.id){
   box.introAccount={
    id:session.user.id,
    async claim(signal){
     const {data}=await auth.getSession();
     if(data.session?.user.id!==session.user.id)throw Error();
     const response=await fetch(base+'/rest/v1/rpc/of_claim_intro',{
      method:'POST',headers:{apikey,Authorization:'Bearer '+data.session.access_token,
       'Content-Type':'application/json'},body:'{}',signal
     });
     if(!response.ok)throw Error();
     const first=await response.json();
     if(typeof first!=='boolean')throw Error();
     return first;
    }
   };
  }
  controls.replaceChildren();
  status.textContent='Signed in with '+name;
  note.textContent='This session stays in this tab. Cloud backup is optional for Supabase accounts.';
  button(controls,'Sign out',async()=>{
   if(ig)sessionStorage.removeItem(igKey);
   else{
    const {error}=await auth.signOut({scope:'local'});
    if(error){note.textContent='Could not sign out. Check your connection and retry.';return;}
   }
   location.reload();
  });
  function expired(){
   delete box.introAccount;
   status.textContent='Guest mode · Session ended.';
   note.textContent='Reload after your match to sign in again.';
   controls.replaceChildren();
  }
  if(!ig)privatePlay({auth,base,apikey,controls,add,button});
  if(ig)setTimeout(()=>{
   sessionStorage.removeItem(igKey);
   expired();
  },Math.max(0,Number(sessionStorage.getItem(igKey).split(':')[0])-Date.now()));
  else auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')expired()});
 }
 const igSession=sessionStorage.getItem(igKey);
 if(igSession){
  try{if((await instagram({session:igSession})).valid)return signed(labels.instagram,true);}
  catch{sessionStorage.removeItem(igKey);}
 }
 const {data}=await auth.getSession();
 if(data.session){
  const {data:{user}}=await auth.getUser();
  if(user)return signed(labels[user.app_metadata.provider]||'email',false,data.session);
 }
 const response=await fetch(base+'/auth/v1/settings',{headers:{apikey},signal:AbortSignal.timeout(9000)});
 if(!response.ok)throw Error();
 const {external}=await response.json();
 note.textContent=message+'Supabase connected · Choose a sign-in method.';
 if(external.email){
  const form=add(controls,'form');
  function input(label,type,autocomplete){
   const el=add(add(form,'label',label+' '),'input');
   el.type=type;el.autocomplete=autocomplete;el.required=true;
   el.style.maxWidth='100%';
   return el;
  }
  const email=input('Email','email','username'),password=input('Password','password','current-password');
  form.style.cssText='display:flex;align-items:end;flex-wrap:wrap;gap:10px;margin:12px 0';
  const login=add(form,'button','Sign in with email');
  const signup=add(form,'button','Create account');
  login.type=signup.type='submit';
  form.onsubmit=async e=>{
   e.preventDefault();
   const create=e.submitter===signup;
   login.disabled=signup.disabled=true;
   note.textContent='Connecting…';
   try{
    const credentials={email:email.value.trim(),password:password.value};
    const result=create?await auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}):await auth.signInWithPassword(credentials);
    if(result.error)throw result.error;
    if(result.data.session)return signed('email',false,result.data.session);
    sessionStorage.setItem(pending,JSON.stringify({provider:'email',time:Date.now()}));
    note.textContent='Check your email to confirm, then return here to sign in.';
   }catch{note.textContent=create?'Account creation failed. Check your email and password or retry later.':'Check your email, password and email confirmation, then retry.';}
   finally{password.value='';login.disabled=signup.disabled=false;}
  };
 }
 const instagramSettings=instagram({}).catch(()=>null);
 for(const [provider,name] of Object.entries(labels)){
  const ig=provider==='instagram'?await instagramSettings:null;
  if(box.introAccount)return;
  const active=provider==='instagram'?ig?.enabled&&ig.id:external[provider]===true;
  const b=button(controls,active?'Sign in with '+name:name+' · '+(provider==='instagram'&&!ig?'Unavailable':'Setup pending'),async()=>{
   const state=crypto.randomUUID();
   sessionStorage.setItem(pending,JSON.stringify({provider,time:Date.now(),state}));
   try{
    if(provider==='instagram'){
     const params=new URLSearchParams({client_id:ig.id,redirect_uri:redirectTo,response_type:'code',scope:'instagram_business_basic',state});
     location.assign('https://www.instagram.com/oauth/authorize?'+params);
    }else{
     const {error}=await auth.signInWithOAuth({provider,options:{redirectTo}});
     if(error)throw error;
    }
   }catch{sessionStorage.removeItem(pending);note.textContent='Sign-in unavailable. Please try again.';}
  });
  b.disabled=!active;
 }
}

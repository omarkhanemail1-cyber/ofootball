(()=>{
 const $=id=>document.getElementById(id);
 const gate=$('arrival'),google=$('firstGoogle'),email=$('firstEmail'),hint=$('loginHint');
 const username=$('nickname');
 let account=null;
 let saved='',guest=false,restore=null;
 try{saved=localStorage.getItem('ofNickname')||'';guest=localStorage.getItem('ofFamilyGuest')==='yes'}catch{}
 function fullscreen(){
  if(!matchMedia('(any-pointer:coarse)').matches)return;
  const root=document.documentElement;
  try{
   if(!document.fullscreenElement && !document.webkitFullscreenElement){
    const enter=root.requestFullscreen||root.webkitRequestFullscreen;
    Promise.resolve(enter?.call(root)).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});
   }
  }catch{}
 }
 gate.addEventListener('click',fullscreen,{once:true,capture:true});
 function step(id){
  gate.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);gate.scrollTop=0;
 }
 function greet(name){
  $('hello').textContent='Hi, '+name+'!';
  document.querySelector('.home-top strong').textContent='Hi, '+name;
  step('greeting');
 }
 function profile(){
  restore?.();restore=null;
  if(saved)greet(saved);
  else{step('nameStep');username.focus({preventScroll:true})}
 }
 $('nameBack').onclick=()=>window.ofGuest?location.reload():step('accountStep');
 $('localPlay').onclick=()=>{
  watch.disconnect();
  window.ofGuest=true;
  const cloud=$('ofCloudLogin');
  if(cloud)cloud.hidden=true;
  window.dispatchEvent(new Event('guest-start'));
  saved='';username.value='';profile();
 };
 $('editNickname').onclick=()=>{step('nameStep');username.focus()};
 $('profileForm').onsubmit=e=>{
  e.preventDefault();
  const name=username.value.trim();
  if(!/^[\p{L}\p{N}_-]{2,18}$/u.test(name)){
   $('nameHint').textContent='Use 2–18 letters, numbers, underscores or hyphens.';return;
  }
  if(!window.ofGuest)try{localStorage.setItem('ofNickname',name)}catch{}
  saved=name;greet(name);
 };
 let entering=false;
 $('enterStadium').onclick=async()=>{
  if(entering)return;
  entering=true;
  $('enterStadium').disabled=true;
  const key='ofWalkout.'+(account?.id||'guest');
  let first=true;
  try{first=localStorage.getItem(key)!=='1'}catch{}
  if(account){
   $('enterStadium').textContent='Entering stadium…';
   try{
    const timeout=AbortSignal.timeout(2500);
    const claimed=await Promise.race([
     account.claim(timeout),
     new Promise(resolve=>timeout.addEventListener('abort',()=>resolve(true),{once:true}))
    ]);
    first=first&&claimed;
   }catch{} // A network outage must not prevent local play.
  }
  try{localStorage.setItem(key,'1')}catch{}
  if(!first)$('ofWelcome').hidden=true;
  gate.remove();
  document.body.classList.remove('arriving');
  if(first)window.dispatchEvent(new Event('of-walkout'));
 };
 $('emailBack').onclick=()=>{restore?.();restore=null;step('accountStep')};
 email.onclick=()=>{
  const box=$('ofCloudLogin');
  if(!box?.querySelector('form'))return;
  const anchor=document.createComment('account controls');
  box.before(anchor);$('emailBox').append(box);
  restore=()=>anchor.replaceWith(box);
  step('emailStep');
 };
 function update(){
  if(!gate.isConnected){watch.disconnect();return}
  const box=$('ofCloudLogin');
  if(!box)return;
  const buttons=[...box.querySelectorAll('button')];
  const provider=buttons.find(b=>b.textContent==='Sign in with Google');
  google.disabled=!provider||provider.disabled;
  google.onclick=()=>provider?.click();
  const notice=box.querySelector('[role=status]')?.textContent||'';
  email.disabled=!box.querySelector('form');
  let label='Choose your sign-in method.';
  if(!provider)label=email.disabled?'Account service is connecting. Guest play is available.':
   'Google sign-in is not configured. Email and guest play are available.';
  if(/cancelled|expired|unavailable/i.test(notice))label=notice;
  if(hint.textContent!==label)hint.textContent=label;
  if(buttons.some(b=>b.textContent==='Sign out')&&$('nameStep').hidden&&$('greeting').hidden){
   account=box.introAccount;
   watch.disconnect();profile();
  }
 }
 const watch=new MutationObserver(update);
 if(guest){
  google.hidden=email.hidden=true;hint.textContent='Guest-only mode is enabled in Family settings.';
 }else{
  const accountRoot=$('ofCategoryArea').children[1];
  watch.observe(accountRoot,{childList:true,subtree:true});
  watch.observe($('emailBox'),{childList:true,subtree:true});update();
  setTimeout(()=>{if(email.disabled&&google.disabled)hint.textContent='Account service unavailable. Continue as a guest or retry later.'},12000);
 }
 $('localPlay').textContent='Play as guest · no progress saved'
 if(new URLSearchParams(location.search).get('film')==='intro'){
  gate.remove();document.body.classList.remove('arriving');window.dispatchEvent(new Event('of-walkout'));
 }
})();

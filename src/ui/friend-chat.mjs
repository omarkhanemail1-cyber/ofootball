// Only a fixed numeric code leaves the device, never the typed draft.
const phrases=['Good game!','Nice pass!','Well played!','Ready?','Yes','One minute','Great goal!','Good save!','Rematch?','Thanks!'];
const normal=s=>s.trim().toLowerCase().replace(/[!?]$/,'');
export function footballChat({card,id,add,rpc}){
 const box=add(card,'details');box.className='friendChat';
 const summary=add(box,'summary','Football chat');
 add(box,'p','Both friends must turn on chat. It lasts up to 20 minutes. Only listed phrases can be sent. Turning off ends the chat for both.');
 const status=add(box,'output','Chat off');
 const toggle=add(box,'button','Enable football chat');toggle.type='button';
 const feed=add(box,'div');feed.setAttribute('role','log');
 const form=add(box,'form'),input=add(form,'input');
 input.placeholder='Type a listed phrase';input.maxLength=32;input.autocomplete='off';
 input.setAttribute('aria-label','Football phrase');
 const send=add(form,'button','Send');send.type='submit';
 const note=add(form,'output');
 for(const phrase of phrases){
  const b=add(form,'button',phrase);b.type='button';
  b.onclick=()=>{input.value=phrase;form.requestSubmit()};
 }
 form.hidden=true;
 let enabled=false,busy=false,timer,signature='',previous=card;
 function draw(data){
  enabled=data.enabled;form.hidden=!data.ready;
  toggle.textContent=enabled?'Turn off chat':'Enable football chat';
  status.textContent=data.ready?'Connected':enabled?'Waiting for friend to enable chat':'Chat off';
  const key=JSON.stringify(data.messages);
  if(signature===key)return;
  signature=key;feed.replaceChildren();
  for(const [side,i] of data.messages)add(feed,'div',(side===data.first?'You · ':'Friend · ')+phrases[i]);
  feed.scrollTop=feed.scrollHeight;
  const last=data.messages.at(-1);
  summary.textContent=last&&last[0]!==data.first?'Chat · '+phrases[last[1]]:'Football chat';
 }
 async function update(op,phrase){
  if(busy)return;
  busy=true;toggle.disabled=true;send.disabled=true;clearTimeout(timer);
  try{
   const data=await rpc(op,{id,...(op==='say'?{phrase}:{})},'of_phrases30');
   if(!data)throw Error();
   if(!card.isConnected||window.ofGuest)return;
   draw(data);
   if(op==='say'){note.textContent='Sent';input.value=''}
  }catch{
   if(op==='say')note.textContent='Message unavailable. Wait two seconds and try again.';
   else{draw({enabled:false,ready:false,messages:[]});status.textContent='Unavailable. Check connection and friend settings.'}
  }finally{
   busy=false;toggle.disabled=false;send.disabled=false;
   if(!window.ofGuest&&card.isConnected&&(enabled||box.open))timer=setTimeout(()=>update('read'),2500);
  }
 }
 toggle.onclick=()=>update(enabled?'off':'on');
 box.addEventListener('keydown',e=>{if(e.target===input)e.stopPropagation()});
 box.ontoggle=()=>{
  if(box.open&&!enabled)update('read');
  if(!box.open&&box.contains(document.activeElement)){
   document.activeElement.blur();
   box.closest('dialog')?.querySelector('canvas')?.focus({preventScroll:true});
  }
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const i=phrases.findIndex(p=>normal(p)===normal(input.value));
  if(i<0){input.value='';note.textContent='Choose a listed phrase. Nothing sent.';return}
  if(busy){note.textContent='Refreshing. Tap Send again.';return}
  update('say',i);
 };
 return {
  enter(parent){previous=box.parentNode;box.open=false;parent.append(box);box.classList.add('inGameChat');if(enabled)update('read')},
  leave(){box.classList.remove('inGameChat');previous.prepend(box);box.open=false}
 };
}

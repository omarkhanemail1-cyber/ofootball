import {legends} from '../systems/transfers.mjs?v=48';
import {transferPrice} from '../systems/economy.mjs';

const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim();
export function coachDesk({body,dialog,add,button,form,input,manager}){
 const bar=add(body,'div');bar.className='coachCall';body.insertBefore(bar,form);
 const dot=add(bar,'span');dot.className='callDot';
 const state=add(bar,'output','Type a question or start a voice call.');
 const call=button(bar,'Call coach',toggle),mic=button(bar,'Talk',listen);
 mic.hidden=true;
 const offer=add(body,'div');offer.className='coachOffer';
 let active=false,recognition=null,turn=0,utterance;
 function interrupt(){
  turn++;
  if(recognition){recognition.abort();recognition=null}
  if(utterance){speechSynthesis.cancel();utterance=null}
  mic.disabled=false;
 }
 function stop(){
  active=false;interrupt();bar.removeAttribute('data-live');mic.hidden=true;
  call.textContent='Call coach';state.textContent='Call ended · You can still type.';
 }
 function toggle(){
  if(active)return stop();
  active=true;call.textContent='End call';mic.hidden=false;bar.dataset.live='ready';
  speak('Hi, I’m '+manager.value+'. Ask about your match or say sell followed by a player name.');
 }
 function speak(text){
  if(!active)return;
  interrupt();
  const token=turn;
  const ready=()=>{if(token===turn){bar.dataset.live='ready';state.textContent='Tap Talk or type. Voice uses local speech only.'}};
  const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));
  if(!voice){state.textContent='No local English voice. Read replies below or tap Talk.';return}
  utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;
  utterance.onend=utterance.onerror=ready;
  bar.dataset.live='speaking';state.textContent=manager.value+' is speaking';
  speechSynthesis.speak(utterance);
 }
 async function listen(){
  interrupt();const token=turn;
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const fallback=()=>{if(token===turn){mic.disabled=false;bar.dataset.live='ready';state.textContent='Local microphone unavailable. Type below or use keyboard dictation.'}};
  try{
   mic.disabled=true;
   if(!Speech?.available||!('processLocally' in Speech.prototype)||
     await Speech.available({langs:['en-US'],processLocally:true})!=='available')return fallback();
   if(token!==turn||!dialog.open||!body.isConnected)return;
   const r=recognition=new Speech();r.lang='en-US';r.processLocally=true;r.interimResults=false;
   r.onresult=e=>{
    if(token!==turn||!dialog.open||!body.isConnected)return;
    input.value=e.results[0][0].transcript.trim().slice(0,input.maxLength);
    recognition=null;form.requestSubmit();
   };
   r.onerror=fallback;
   r.onend=()=>{if(token===turn&&recognition===r){recognition=null;fallback()}};
   state.textContent='Listening…';bar.dataset.live='listening';r.start();
  }catch{fallback()}
 }
 const closed=()=>{if(!dialog.open)stop()};
 dialog.addEventListener('close',closed);
 const observer=new MutationObserver(()=>{if(!body.isConnected){stop();dialog.removeEventListener('close',closed);observer.disconnect()}});
 observer.observe(dialog,{childList:true});
 function sale(q){
  offer.replaceChildren();
  if(!/\bsell\b/i.test(q))return;
  const owned=legends.filter(p=>day16Records.signings.includes(p.id)&&['coins','tokens'].includes(day16Records.receipts?.[p.id]));
  if(!owned.length)return 'You have no players with a purchase receipt to sell yet.';
  const name=clean(q).split(/\bsell\b/).pop().trim().replace(/^(my player |my |player )/,'').replace(/ please$/,'');
  const matches=owned.filter(p=>clean(p.name)===name||clean(p.name).split(' ').includes(name));
  if(matches.length!==1){
   for(const p of owned)button(offer,p.name,()=>{input.value='Sell '+p.name;form.requestSubmit()});
   return 'Choose a player to review the price. Your squad has not changed.';
  }
  const p=matches[0],currency=day16Records.receipts[p.id];
  const price=transferPrice(p.rating)[currency].toLocaleString()+' O-'+currency;
  add(offer,'strong',p.name+' · '+price);
  button(offer,'Review sale',()=>{
   const market=document.getElementById('legendMarket');
   const out=market.querySelector('[aria-label="Outgoing legend"]');
   out.value=p.id;
   if(out.value!==p.id||day16Records.receipts?.[p.id]!==currency){offer.textContent='Player unavailable. Ask for a new quote.';return}
   out.onchange();
   market.querySelector('[data-coach-sale]').click();
   const result=day16Records.signings.includes(p.id)?'No sale. '+p.name+' stays in your squad.':'Sold '+p.name+' for '+price+'.';
   offer.textContent=result;speak(result);
  });
  button(offer,'Keep player',()=>{offer.textContent='Player kept.'});
  return 'Selling '+p.name+' returns '+price+'. Tap Review sale to confirm, or keep the player.';
 }
 return {sale,speak};
}

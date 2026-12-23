from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:8081',wait_until='domcontentloaded')
 p.wait_for_selector('#centreNav',state='attached')
 p.evaluate("""()=>{
 arrival.remove();ofWelcome.hidden=true;show('home');
 window.hit=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent===t).click();
 hit(centreNav,'Friends · UCL');hit(centrePanel,'Play on one device');
 if(!friendsCup.open)throw Error('shortcut');
 window.ofGuest=true;
 day16Records.signings=['legend-0'];day16Records.receipts={'legend-0':'coins'};day16Records.coins=0;
 day16RenderRecords();
 window.spoken=[];
 speechSynthesis.getVoices=()=>[{localService:true,lang:'en-US'}];
 window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
 speechSynthesis.speak=u=>{spoken.push(u.text);u.onend()};
 window.SpeechRecognition=class{
  get processLocally(){return true} set processLocally(v){if(!v)throw Error('remote')}
  static async available(){return 'available'}
  start(){this.onresult({results:[[{transcript:'Sell Xavi.'}]]})}
 };
 hit(centreNav,'AI Coach');hit(centrePanel,'Call coach');hit(centrePanel,'Talk');
 }""")
 p.wait_for_function("spoken.some(t=>t.includes('Selling Xavi'))",timeout=5000)
 p.evaluate("""()=>{
 window.confirm=()=>false;hit(centrePanel,'Review sale');
 if(day16Records.coins!==0||!day16Records.signings.length)throw Error('cancel');
 const f=centrePanel.querySelector('form');f.querySelector('input').value='Sell Xavi';f.requestSubmit();
 window.confirm=msg=>msg.includes('Xavi')&&msg.includes('5,000,000');
 hit(centrePanel,'Review sale');
 if(day16Records.coins!==5000000||day16Records.signings.length)throw Error('sale');
 window.SpeechRecognition=window.webkitSpeechRecognition=undefined;hit(centrePanel,'Talk');
 if(!centrePanel.textContent.includes('Local microphone unavailable'))throw Error('fallback');
 hit(centrePanel,'End call');
 }""")
 assert not errors,errors
 print('Shortcut, simulated local voice, cancellation, typed sale and fallback passed')

# Run against the repository root served on port 8042.
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(844,390),(390,844),(1024,768)]:
  p=b.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.played=0;const orig=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){played++;return orig.apply(this,args)};localStorage.ofPersonalRecordsV1='{"coins":777}'""")
  p.goto('http://localhost:8042',wait_until='domcontentloaded')
  p.wait_for_timeout(800)
  if width==844:
   p.evaluate("""()=>{
    document.body.classList.remove('arriving');ofCupEntry.click();
    const click=text=>[...cupContent.querySelectorAll('button')].find(b=>b.textContent===text).click();
    click('Brazil');click('Save tournament');click('Abandon tournament');click('Resume saved World Cup');
   }""")
   assert 'Brazil · Group match 1' in p.text_content('#cupContent')
   p.evaluate("""()=>{
    const clip=[55,60].map(x=>({p:Array.from({length:22},(_,i)=>[10+3*i,50]),b:[x,50],height:0,colors:[['#123456','#456789'],['#fff','#777']]}));
    ofAddHighlights(document.body,[{minute:1,type:'goal',name:'Test',clip}]);
    document.body.lastElementChild.click();
   }""")
   print("3D available",p.evaluate("prepareHighlightCamera()"))
   for i in range(4):p.select_option('#replayEditor [aria-label="Replay camera"]',index=i)
   p.evaluate("document.querySelector('#replayEditor').close()")
  p.evaluate("""()=>{document.querySelector('#localPlay').click();document.querySelector('#arrival').remove();document.body.classList.remove('arriving');show('home');document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#centreNav button:nth-child(1)');[...document.querySelectorAll('#centreNav button')].find(x=>x.textContent==='AI Coach').click()}""")
  p.fill('[aria-label="Ask your coach"]','What formation?')
  p.press('[aria-label="Ask your coach"]','Enter')
  assert '4-4-2' in p.inner_text('#coachFeed')
  p.evaluate("""()=>{document.querySelector('dialog[open]').close();day16Records.coins=12000000;day16RenderRecords();window.confirm=()=>true;[...document.querySelectorAll('#legendMarket button')].find(x=>x.textContent.startsWith('Pay ')&&x.textContent.includes('Coins')).click()}""")
  assert p.evaluate('day16Records.signings.length===1')
  p.evaluate("""()=>{[...document.querySelectorAll('#legendMarket button')].find(x=>x.textContent.startsWith('Sell via')).click()}""")
  assert p.evaluate("day16Records.coins===12000000&&day16Records.signings.length===0&&JSON.parse(localStorage.ofPersonalRecordsV1).coins===777")
  p.evaluate("""()=>{document.querySelector('#friendsCup button').click();possession='away';window.dispatchEvent(new CustomEvent('match-call',{detail:4}))}""")
  p.wait_for_timeout(1100)
  print(width,p.evaluate("""[played,document.querySelector('#match').className,[...document.querySelectorAll('#match button')].filter(b=>b.offsetWidth).map(b=>[b.textContent.slice(0,10),b.getBoundingClientRect().x|0,b.getBoundingClientRect().y|0]).slice(0,9)]"""),errors)
  assert p.evaluate('played>0')
  pause=p.locator('#ofMiniPause').bounding_box()
  for x in ['Switch','Tackle']:
   action=p.locator('#ofTouchActions button:visible',has_text=x).bounding_box()
   assert pause['y']+pause['height']<action['y'] and action['x']+action['width']<=width
  assert not errors,errors
  p.close()

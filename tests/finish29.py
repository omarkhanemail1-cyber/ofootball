"""Local smoke coverage. Run with the game served on port 8081."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 p=b.new_page()
 p.set_default_timeout(8000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""window.songs=[];window.Audio=class extends Audio{constructor(...args){super(...args);songs.push(this)}}""")
 p.goto('http://localhost:8081')
 r=p.evaluate
 r("""arrival.remove();document.body.classList.remove('arriving');ofWelcome.hidden=true;show('home');
 window.hit=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent===t).click();
 window.check=(ok,label)=>{if(!ok)throw Error(label)};void 0""")
 print('page errors',errors)
 r("""hit(document,'Switch 3D / classic');
 hit(document.getElementById('centreNav'),'AI Coach');
 const coach=document.getElementById('centrePanel');
 for(const t of ['🏃 Training','Squad','Transfers','Games'])hit(coach,t);
 check(coachFeed.textContent.includes('legends signed'),'squad');
 check(coachFeed.textContent.includes('sprint'),'training');
 check(coachFeed.textContent.includes('Selected player'),'purchase advice');
 coach.querySelector('select').selectedIndex=1;hit(coach,'Formation');
 check(coachFeed.textContent.includes('4-3-3'),'other manager');
 coach.close();hit(document.getElementById('centreNav'),'AI Coach');
 check(coachFeed.textContent.includes('4-3-3'),'chat history');coach.close();
 const market=document.getElementById('legendMarket');
 window.filter=(name,n)=>{const s=market.querySelector('[aria-label="'+name+'"]');s.selectedIndex=n;s.onchange()};
 window.rows=()=>market.querySelectorAll('article').length;
 for(const field of ['Minimum rating','Position','Playing career','Maximum O-Coins']){
   filter(field,field==='Minimum rating'?3:1);check(rows()>0&&rows()<11,field);filter(field,0)
 }
 filter('Sort by',2);check(market.querySelector('article b').textContent.includes('Andrés'),'sort');
 const q=market.querySelector('input[type=search]');q.value='xavi';q.oninput();check(rows()===1,'search');
 hit(market,'☆ Watch');q.value='';q.oninput();filter('Collection',2);check(rows()===1,'watchlist');filter('Collection',0);
 day16Records.coins=30000000;day16RenderRecords();hit(market,'+ Order');hit(market,'+ Order');
 window.confirm=()=>false;hit(market,'Review order');check(!day16Records.signings.length,'cancel');
 window.confirm=()=>true;hit(market,'Review order');filter('Collection',1);check(rows()===2,'purchases '+market.innerText.slice(0,750)+JSON.stringify(day16Records.signings));
 hit(market,'+ Order');hit(market,'+ Order');market.querySelector('[aria-label="Order type"]').selectedIndex=1;
 hit(market,'Review order');check(day16Records.coins===30000000&&rows()===0,'sales');
 check(market.textContent.includes('Completed · sell'),'history');
 filter('Collection',0);market.querySelector('article button').click();
 check(!market.querySelector('canvas').hidden&&market.textContent.includes('Low')&&market.textContent.includes('High'),'prices');
 check(document.querySelector('#accountStep')===null,'gate removed');
 if(ofMusic.getAttribute('aria-pressed')!=='true')ofMusic.click();window.song=songs.find(s=>s.src.includes('team0.mp4'));void 0""")
 print('coach and market passed')
 p.wait_for_function('song&&!song.paused&&song.currentTime>0')
 r("""hit(sound26,'Skip track');hit(sound26,'Mute music');
 const vol=sound26.querySelector('input[type=range]');vol.value=20;vol.oninput();
 check(song.muted&&Math.abs(song.volume-.2)<.001&&song.src.includes('team1.mp4'),'music');
 for(let i=0;i<14;i++)song.dispatchEvent(new Event('ended'));check(song.src.includes('team0.mp4')&&Math.abs(song.volume-.2)<.001,'loop');
 const comp=circuit26.querySelector('select');
 for(const name of ['Nations League','Europa League','Conference League','Women · European club cup','MLS','Canadian Premier League']){
  comp.value=[...comp.options].find(o=>o.value.includes(name)).value;comp.onchange();
  check(circuit26.querySelectorAll('select')[1].options.length>=4,name)
 }
 startMatch();kickoffSide=null;paused=false;
 for(const slot of [0,11]){
  const before=bigIdentity(slot+1).name;
  disciplineFoul({defender:slot,forceRed:true,x:20,y:40});
  check(!players[slot].dismissed&&players[slot+1].dismissed&&bigIdentity(slot).name===before,'keeper')
 }
 disciplineFoul({defender:4,severity:0,ballFirst:true});check(disciplineCards[4]===0,'clean tackle');
 const f={defender:5,severity:.7};disciplineFoul(f);disciplineFoul(f);
 check(cardEvent.secondYellow&&players[5].dismissed&&players[5].dismissalExit,'second booking');
 goalCelebration={at:performance.now()};pauseMatch();subToggle.click();
 check(!paused&&subPanel.style.display!=='block','goal protected');
 goalCelebration=null;void 0""")
 p.wait_for_function('song.paused')
 r("show('home')")
 p.wait_for_function('!song.paused')
 print('audio, modes, goal and referee passed',errors)
 assert not errors,errors
 b.close()

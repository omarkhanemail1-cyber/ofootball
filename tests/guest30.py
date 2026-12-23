"""Guest wallet, collection, calendar and skill history isolation."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=which('chromium'))
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""localStorage.ofPersonalRecordsV1=JSON.stringify({coins:99887});
 localStorage.ofNickname='SavedPlayer';
 localStorage.ofConeBest='3.2';
 localStorage.ofCareer21=JSON.stringify({badges:['Barcelona']});""")
 p.goto('http://localhost:8081')
 r=p.evaluate
 assert r("document.querySelectorAll('.marketKit').length===11")
 assert r("document.querySelectorAll('.fiveCollection .collected').length===1")
 r("localPlay.click();nickname.value='NewGuest';profileForm.requestSubmit()")
 assert r("window.ofGuest&&day16Records.coins===0&&localStorage.ofNickname==='SavedPlayer'")
 assert r("document.querySelectorAll('.fiveCollection .collected').length===0")
 r("""arrival.remove();document.body.classList.remove('arriving');ofWelcome.hidden=true;show('home');
 const hit=(root,label)=>[...root.querySelectorAll('button')].find(b=>b.textContent===label).click();
 hit(centreNav,'AI Coach');hit(centrePanel,'🏃 Training');""")
 assert '3.2 seconds' not in r('coachFeed.textContent')
 r("""centrePanel.close();const menu=[...document.querySelectorAll('select')].find(s=>s.options[0]?.text==='YYYY');window.yr=menu;
 window.realDate=Date;window.Date=class extends realDate{constructor(...args){super(...(args.length?args:[2028,0,1]))}};
 yr.dispatchEvent(new Event('change',{bubbles:true}));""")
 assert r("yr.options[1].value==='2028'&&yr.options[yr.options.length-1].value==='1950'")
 assert r("""()=>{if(ofCategoryArea.children[1].hidden)document.querySelector('[data-category="1"]').click();for(let el=eventCards;el;el=el.parentElement){if(el.tagName==='DETAILS')el.open=true;}eventCards.dispatchEvent(new Event('toggle'));
 const card=eventCards.querySelector('article');
 return card&&card.getAnimations().some(a=>a.animationName==='eventLight')}""")
 r("window.Date=realDate;startMatch();kickoffSide=null;paused=false;ofRecordMatchEvent('goal','home',9,false);ofRecordMatchEvent('yellow','away',15,false);score=[2,0];seconds=matchDuration-1;tick()")
 assert r("""day16Records.coins===500&&JSON.parse(localStorage.ofPersonalRecordsV1).coins===99887&&
 !localStorage.ofLocalMatchHistory27&&!localStorage.ofSeason22&&localStorage.ofConeBest==='3.2'""")
 assert r("""()=>{
   show('home');[...centreNav.querySelectorAll('button')].find(b=>b.textContent==='AI Coach').click();
   const form=centrePanel.querySelector('form');
   const query=q=>{form.querySelector('input').value=q;form.requestSubmit();return coachFeed.lastElementChild.textContent};
   return query('Who scored in match 1?').includes('Goal · ')&&query('cards match 1').includes('Yellow card · ');
 }""")
 assert not errors,errors
 print('Guest wallet, identity, career, training, result isolation and calendar rollover passed')
 b.close()

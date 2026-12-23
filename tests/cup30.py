"""Exercise a save, reload, group draw, goals, assist and fullscreen controls."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=which('chromium'))
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(10000)
 p.goto('http://localhost:8081')
 r=p.evaluate
 setup="""arrival.remove();document.body.classList.remove('arriving');ofWelcome.hidden=true;
 window.hit=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith(t)).click();
 hit('Switch 3D / classic');show('home');ofCupEntry.click()"""
 r(setup)
 r("""hit('Shuffle draw');cupContent.querySelectorAll('details')[1].querySelector('button').click();
 window.play=()=>{hit('Choose lineup');startMatch();kickoffSide=null;paused=false;awardLastPass={from:8,to:9,side:'home'};
 finishLineGoal('home',9,true);finishLineGoal('home',9,true);if(score[0]!==1)throw Error('duplicate goal');
 goalCelebration=null;seconds=matchDuration;hit('Finish match / view tournament')};
 play();play();play();hit('Save tournament')""")
 data=r("JSON.parse(localStorage.ofWorldCup28)")
 draw=data['order']
 assert len(set(draw))==48
 state=data['state']
 assert sum(i['goals'] for i in state['players'])==3 and sum(i['assists'] for i in state['players'])==3
 pairs=state['brackets'][0]
 assert len(set(name for row in pairs for name in row['teams']))==32
 assert all(draw.index(row['teams'][0])//4!=draw.index(row['teams'][1])//4 for row in pairs)
 p.reload()
 r(setup)
 r("hit('Resume saved World Cup')")
 assert 'Round of 32' in r('cupContent.textContent') and 'Assists 3' in r('cupContent.textContent')
 print('World Cup draw, aggregate goals, assists and recovery passed')
 r("startMatch();kickoffSide=null;paused=false;document.getElementById('expandPitch').scrollIntoView()")
 p.locator('#expandPitch').click()
 p.wait_for_function('document.fullscreenElement===match')
 r("""const clip=[{p:[[20,20]],b:[20,20]}];ofAddHighlights(match,[{minute:1,type:'goal',name:'A',clip},{minute:2,type:'goal',name:'B',clip}]);match.lastElementChild.click()""")
 assert p.locator('#replayEditor').is_visible()
 assert r("paused&&replayEditor.querySelector('label select').options.length===2")
 r("replayEditor.close()")
 p.wait_for_function('!paused')
 p.click('#matchExitFull')
 p.wait_for_function('!document.fullscreenElement')
 r("match.classList.add('ofPseudoFullscreen')")
 p.click('#matchExitFull')
 assert r("!match.classList.contains('ofPseudoFullscreen')")
 r("kickoffSide=null;paused=false;seconds=matchDuration-1;tick();hit('Continue to match summary');tick()")
 assert r('finalScoreOverlay.hidden')
 assert not errors,errors
 print('Fullscreen replay, pause restoration, exit and full-time dismissal passed')
 b.close()

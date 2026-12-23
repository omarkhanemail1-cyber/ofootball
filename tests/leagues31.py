"""Serve on localhost:8081. Script results through the actual competition controls."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(e.stack))
    page.goto('http://localhost:8081')
    print(page.evaluate("""()=>{
      arrival.remove();ofWelcome.hidden=true;show('home');
      const click=(el,t)=>[...el.querySelectorAll('button')].find(b=>b.textContent===t).click();
      click(document,'CHAMPIONS LEAGUE');
      const root=document.getElementById('championsCup');
      if(root.querySelectorAll('button').length!==37)throw Error('field size');
      const club=root.querySelectorAll('button')[1].textContent;
      click(root,club);
      for(let i=0;i<12;i++){
        click(root,'Choose kits and lineup');
        seconds=matchDuration;score=[4,0];click(document,'Record Champions League result');
      }
      if(!root.textContent.includes('Champion: '+club))throw Error(root.textContent.slice(0,300));
      const key='ofCircuit26',old=localStorage.getItem(key);
      window.ofGuest=true;dispatchEvent(new Event('guest-start'));
      const [mode,team]=circuit26.querySelectorAll('select'), completed=[];
      for(const option of mode.options){
        mode.value=option.value;mode.onchange();
        const selected=team.options[team.length-1].value;
        team.value=selected;click(circuit26,'Begin competition');
        const opponents=new Set();
        for(let i=0;i<team.length&&!circuit26.textContent.includes('Champion · ');i++){
          click(circuit26,'Play circuit fixture');
          if(homeClub!==selected||awayClub===selected||opponents.has(awayClub))throw Error(mode.value+' fixture '+i);
          opponents.add(awayClub);
          score=[5,0];
          dispatchEvent(new CustomEvent('of-result',{detail:{home:homeClub,away:awayClub,homeGoals:5,awayGoals:0}}));
          show('home');
        }
        if(!circuit26.textContent.includes('Champion · '+selected))throw Error(mode.value);
        if(!mode.value.endsWith('cup')&&opponents.size!==team.length-1)throw Error('schedule');
        completed.push(mode.value);
      }
      if(localStorage.getItem(key)!==old)throw Error('guest saved');
      const [first,second]=friendsCup.querySelectorAll('select');
      for(const [label,team,h] of [['Play first leg',first,3],['Play return leg',second,2]]){
        click(friendsCup,label);
        if(homeClub!==team.value)throw Error('wrong home player');
        score=[h,0];
        dispatchEvent(new CustomEvent('of-result',{detail:{home:homeClub,away:awayClub,homeGoals:h,awayGoals:0}}));
        show('home');
      }
      if(!friendsCup.textContent.includes(first.value+' wins!'))throw Error('aggregate result');
      click(centreNav,'AI Coach');
      click(centrePanel,'Compare games');
      if(!coachFeed.textContent.includes('goals allowed'))throw Error('comparison');
      const form=centrePanel.querySelector('form');
      form.querySelector('input').value='why';
      form.requestSubmit();
      if(!coachFeed.textContent.includes('2–0'))throw Error('follow-up');
      return completed;
    }"""))
    assert not errors,errors[:2]

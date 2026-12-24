"""Exercise the production club UI with two independent contexts and the actual migration RPC."""
import subprocess,json,shutil
from playwright.sync_api import sync_playwright
with subprocess.Popen(['node','tests/db22/live.mjs','--unpaired'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True) as db,sync_playwright() as pw:
    club=db.stdout.readline().strip()
    assert club
    def query(i,op,data,*_):
        db.stdin.write(json.dumps([i,op,data,*_])+'\n')
        db.stdin.flush()
        return json.loads(db.stdout.readline())
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    host,peer=b.new_page(),b.new_page()
    for i,p in enumerate([host,peer]):
        p.set_default_timeout(12000)
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.goto('http://localhost:8081',wait_until='domcontentloaded')
        p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
        p.expose_function('clubRpc',lambda *args,n=i:query(n,*args))
        p.evaluate("""async id=>{
          arrival.remove();document.body.classList.remove('arriving');ofWelcome.style.display='none';show('home');
          const {privatePlay}=await import('./src/ui/friends.mjs');
          const add=(p,k,t='')=>{const n=document.createElement(k);n.textContent=t;p.append(n);return n};
          const action=(p,t,fn)=>{const n=add(p,'button',t);n.onclick=fn;return n};
          const orig=window.fetch;
          window.fetch=async(url,opts)=>{
            if(!String(url).startsWith('test/rest/v1/rpc/'))return orig(url,opts);
            const {op,payload}=JSON.parse(opts.body);
            return Response.json(await clubRpc(op,payload,url.split('/').at(-1)));
          };
          privatePlay({auth:{getSession:async()=>({data:{session:{access_token:'fixture'}}})},base:'test',apikey:'fixture',controls:home,add,button:action});
        }""",club)
    def click(p,name):p.get_by_text(name,exact=True).evaluate('b=>b.click()')
    click(host,'Create 15-minute invite')
    host.wait_for_function("document.querySelector('#private22 input[readonly]').value.length===36")
    code=host.locator('[aria-label="Your invitation"]').input_value()
    peer.get_by_placeholder('Friend invite').evaluate('(el,value)=>el.value=value',code)
    click(peer,'Accept invite')
    peer.wait_for_selector('.friendChat',state='attached')
    click(host,'Refresh friends')
    host.wait_for_selector('.friendChat',state='attached')
    for player in (host,peer):
        player.locator('.friendChat summary').click()
        player.get_by_role('button',name='Enable football chat').click()
        player.wait_for_function("document.querySelector('.friendChat').textContent.includes('Turn off chat')")
    host.wait_for_function("!document.querySelector('.friendChat form').hidden")
    host.evaluate("""()=>{const f=document.querySelector('.friendChat form');f.querySelector('input').value='not allowed';f.requestSubmit();
      if(!f.textContent.includes('Nothing sent'))throw Error('unsafe');
      f.querySelector('input').value='Ready?';f.requestSubmit()}""")
    peer.wait_for_function("document.querySelector('.friendChat [role=log]').textContent.includes('Friend · Ready?')")
    click(host,'Champions League · Head to head')
    host.wait_for_selector('[aria-label="Choose your club"]',state='attached')
    click(host,'Invite to head to head')
    host.get_by_text('Cancel head to head',exact=True).wait_for(state='attached')
    click(peer,'Champions League · Head to head')
    peer.get_by_text('Accept with my club',exact=True).wait_for(state='attached')
    click(peer,'Accept with my club')
    peer.get_by_text('Join head to head',exact=True).wait_for(state='attached')
    click(host,'Refresh head to head')
    host.get_by_text('Host head to head',exact=True).wait_for(state='attached')
    click(host,'Host head to head')
    host.wait_for_selector('dialog[open]')
    click(peer,'Join head to head')
    host.wait_for_function('exhibition26')
    assert host.evaluate("homeClub==='Barcelona'&&awayClub==='Real Madrid'")
    chat=peer.locator('dialog[open] .friendChat')
    chat.locator('summary').click()
    chat.locator('input').fill('Yes')
    chat.get_by_role('button',name='Send',exact=True).click()
    chat.locator('summary').click()
    host.wait_for_function("document.querySelector('#match .friendChat [role=log]').textContent.includes('Friend · Yes')")
    peer.keyboard.down('ArrowLeft')
    host.wait_for_function('visitorMask===1')
    host.evaluate("""kickoffSide=null;possession='away';awayCarrier=15;place(15,68,40);moveBall(68,40);flight=null;""")
    host.wait_for_function('players[15].x<67')
    peer.keyboard.up('ArrowLeft')
    peer.keyboard.press('Enter')
    host.wait_for_function("flight?.kind==='shot'&&flight.side==='away'")
    host.evaluate("score=[2,0];seconds=matchDuration;")
    peer.wait_for_function("!document.querySelector('dialog[open]')")
    assert host.evaluate('day16Records.played===0')
    assert not errors,errors
    print('Private two-browser opposing team choice, control, shot and guest wallet passed')
    b.close()
    db.stdin.close()

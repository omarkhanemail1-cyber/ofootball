"""Exercise the production club UI with two independent contexts and the actual migration RPC."""
import subprocess,json,shutil
from playwright.sync_api import sync_playwright
with subprocess.Popen(['node','tests/db22/live.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True) as db,sync_playwright() as pw:
    club=db.stdout.readline().strip()
    assert club
    def query(i,op,data,*_):
        db.stdin.write(json.dumps([i,op,data])+'\n')
        db.stdin.flush()
        return json.loads(db.stdout.readline())
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    host,peer=b.new_page(),b.new_page()
    for i,p in enumerate([host,peer]):
        p.set_default_timeout(12000)
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.goto('http://localhost:8081')
        p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
        p.expose_function('clubRpc',lambda *args,n=i:query(n,*args))
        p.evaluate("""async id=>{
          arrival.remove();document.body.classList.remove('arriving');ofWelcome.style.display='none';show('home');
          const {clubPanel}=await import('./src/ui/club-live.mjs');
          const add=(p,k,t='')=>{const n=document.createElement(k);n.textContent=t;p.append(n);return n};
          const action=(p,t,fn)=>{const n=add(p,'button',t);n.onclick=fn;return n};
          clubPanel({card:add(home,'div'),id,add,action,rpc:clubRpc,note:add(home,'p')});
        }""",club)
    def click(p,name):p.get_by_text(name,exact=True).evaluate('b=>b.click()')
    click(host,'Pro Clubs · Friends World Cup')
    click(host,'Invite to club')
    host.get_by_text('Waiting for friend to accept.',exact=True).wait_for(state='attached')
    click(peer,'Pro Clubs · Friends World Cup')
    click(peer,'Accept club')
    peer.get_by_text('Waiting for captain to host.',exact=True).wait_for(state='attached')
    click(host,'Refresh club')
    click(host,'Host live cup match')
    host.wait_for_selector('dialog[open]')
    click(peer,'Refresh club')
    click(peer,'Join live cup match')
    host.wait_for_function('exhibition26')
    host.evaluate("kickoffSide=null;possession='home';activePlayer=6;place(6,40,40);moveBall(40,40);place(8,52,50)")
    peer.keyboard.down('ArrowRight')
    host.wait_for_function("players[8].x>54")
    peer.keyboard.up('ArrowRight')
    host.evaluate("kickoffSide=null;score=[2,0];seconds=matchDuration-1;tick()")
    for p in [host,peer]:
        p.wait_for_function("!document.querySelector('dialog[open]')&&document.body.textContent.includes('Group 1 · 2–0')")
    assert not errors,errors
    assert host.evaluate('day16Records.played===0')
    print('Two-player club and shared progress passed')
    b.close()
    db.stdin.close()

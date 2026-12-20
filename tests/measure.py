from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,viewport={'width':844,'height':390})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.goto('http://localhost:8081')
    p.get_by_text('Switch 3D / classic',exact=True).evaluate('b=>b.click()')
    p.evaluate("""ofWelcome.style.display='none';show('home');
     matchCheck.querySelector('button').click();startMatch();kickoffSide=null;
     match.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch'}));
     match.dispatchEvent(new PointerEvent('pointercancel',{pointerType:'touch'}))""")
    p.wait_for_timeout(850)
    p.set_viewport_size({'width':390,'height':844})
    p.wait_for_timeout(180)
    p.evaluate("paused=false;seconds=matchDuration-1;tick()")
    report=p.locator('#matchCheck output').text_content()
    print(report)
    assert 'Full time' in report and 'Touch presses 1 · Cancelled 1 · Rotations 1' in report and not errors,errors

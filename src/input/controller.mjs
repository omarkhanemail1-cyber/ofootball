// Standard Gamepad API layout. Feed the same action keys as touch controls.
export function controllerKeys(pad, defending) {
  const keys = new Set();
  if (!pad || pad.mapping !== 'standard' || pad.connected === false) return keys;
  const pressed = i => pad.buttons[i]?.pressed;
  const [x,y] = pad.axes;
  if (pressed(12) || y < -.35) keys.add('ArrowUp');
  if (pressed(13) || y > .35) keys.add('ArrowDown');
  if (pressed(14) || x < -.35) keys.add('ArrowLeft');
  if (pressed(15) || x > .35) keys.add('ArrowRight');
  if (pressed(0)) keys.add(defending?'q':'j');
  if (pressed(1)) keys.add(defending?' ':'k');
  if (pressed(2)) keys.add(defending?' ':'l');
  if (pressed(3) && !defending) keys.add('e');
  if (pressed(7)) keys.add('Shift');
  return keys;
}

export function watchController(state) {
  if (!navigator.getGamepads) return;
  let held = new Set(), previousPause = false;
  function emit(type,key) {
    document.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true,cancelable:true}));
  }
  let activeIndex=null;
  function release(){
    if(held.size)state().cancel();
    for(const key of held)emit('keyup',key);
    held.clear();
    previousPause=false;
    activeIndex=null;
  }
  window.addEventListener('gamepaddisconnected',event=>{
    if(event.gamepad.index===activeIndex)release();
  });
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
  function update() {
    requestAnimationFrame(update);
    const {active,paused,defending,toggle,cancel} = state();
    let pad;
    if (active && !document.hidden && document.hasFocus()) {
      try { pad = Array.from(navigator.getGamepads()).find(p=>p?.connected && p.mapping==='standard'); }
      catch { /* A disabled API releases all previous inputs. */ }
    }
    if(!pad){release();return;}
    if(activeIndex!==null && activeIndex!==pad.index)release();
    activeIndex=pad.index;
    const pause = !!pad?.buttons[9]?.pressed;
    if (pause && !previousPause) toggle();
    previousPause = pause;
    if(held.size && (paused || pause)) cancel();
    const next = controllerKeys(paused || pause ? null : pad,defending);
    for (const key of held) if (!next.has(key)) emit('keyup',key);
    for (const key of next) if (!held.has(key)) emit('keydown',key);
    held = next;
  }
  update();
}

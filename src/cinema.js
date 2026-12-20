// Keep the ordinary Play handler intact when native video or dialog is unavailable.
(() => {
 const dialog = document.createElement('dialog');
 if (!dialog.showModal || !document.createElement('video').canPlayType('video/mp4')) return;
 dialog.id = 'ofCinema';
 dialog.setAttribute('aria-labelledby','filmTitle');
 document.body.append(dialog);
 let volume = .8, silent = false, captions = true;
 function playFilm(kind, onFinish, opening = false) {
   if (dialog.open) return;
   const ad = kind === 'ad';
   const file = 'assets/cinema/' + kind;
   dialog.innerHTML = `
     <header><strong id="filmTitle">${ad?'FEEL EVERY MOMENT':'THE WALKOUT'}</strong>
       <span id="filmTime"></span>
       <button class="exit">${opening?'Skip to introduction':onFinish?'Skip to kickoff':ad?'Skip to game':'Close preview'} →</button></header>
     <div class="picture">
       <video playsinline preload="auto" poster="assets/cinema/orbit.png" aria-labelledby="filmTitle">
         <track kind="captions" label="English" srclang="en" src="${file}.vtt">
       </video>
       <output role="status">Loading film…</output>
     </div>
     <progress aria-label="Playback" max="${ad?40:15}" value="0"></progress>
     <footer>
       <button class="toggle">Play</button><button class="replay">Replay</button>
       <button class="sound">Mute</button><input aria-label="Volume" type="range" min="0" max="1" step=".05">
       <button class="cc" aria-label="Captions">CC</button>
     </footer>`;
   const get = selector => dialog.querySelector(selector);
   const video = get('video'), status = get('output'), slider = get('input');
   let done = false, failed = false, timer, attempt = 0;
   function finish() {
     if (done) return;
     done = true;
     clearTimeout(timer);
     video.pause();
     video.removeAttribute('src');
     video.load();
     dialog.close();
     dialog.replaceChildren();
     onFinish?.();
   }
   function unavailable() {
     if (done) return;
     clearTimeout(timer);
     failed = true;
     status.textContent = 'Film unavailable. Continuing…';
     timer = setTimeout(finish, 1250);
   }
   function loading() {
     if (done) return;
     status.textContent = 'Loading film…';
     clearTimeout(timer);
     timer = setTimeout(unavailable, 12000);
   }
   function sound() {
     video.volume = volume;
     video.muted = silent || volume === 0;
     slider.value = volume;
     get('.sound').textContent = video.muted ? 'Unmute' : 'Mute';
   }
   function setCC() {
     video.textTracks[0].mode = captions ? 'showing' : 'hidden';
     get('.cc').setAttribute('aria-pressed', captions);
   }
   async function resume() {
     if (failed) return;
     const id = ++attempt;
     loading();
     try { await video.play(); }
     catch (err) {
       if (done || id !== attempt || err.name === 'AbortError') return;
       if (err.name !== 'NotAllowedError') return unavailable();
       if (opening && !video.muted) {
         video.muted = true;
         get('.sound').textContent = 'Unmute';
         return resume();
       }
       clearTimeout(timer);
       status.textContent = 'Press Play to begin';
       get('.toggle').focus();
     }
   }
   dialog.oncancel = event => {event.preventDefault();finish()};
   get('.exit').onclick = finish;
   get('.replay').onclick = () => {video.currentTime = 0;resume()};
   get('.toggle').onclick = () => video.paused ? resume() : video.pause();
   get('.sound').onclick = () => {
     silent = !video.muted;
     if (!volume) volume = .8;
     sound();
   };
   slider.oninput = () => {volume = +slider.value;silent = false;sound()};
   get('.cc').onclick = () => {captions = !captions;setCC()};
   video.onended = () => {if (video.ended) finish()};
   video.onerror = unavailable;
   video.onwaiting = () => {if (!failed && !video.paused) loading()};
   video.onplaying = () => {
     if (done || failed) return;
     clearTimeout(timer);
     status.textContent = '';
     get('.toggle').textContent = 'Pause';
   };
   video.onpause = () => {
     if (done || failed || video.ended) return;
     clearTimeout(timer);
     status.textContent = 'Paused';
     get('.toggle').textContent = 'Play';
   };
   video.ontimeupdate = () => {
     if (done) return;
     get('progress').value = video.currentTime;
     get('#filmTime').textContent = '0:' + String(Math.floor(video.currentTime)).padStart(2,'0') + (ad?' / 0:40':' / 0:15');
   };
   dialog.showModal();
   video.src = file + '.mp4';
   sound();
   setCC();
   video.ontimeupdate();
   resume();
 }
 function addButton(target,label,kind) {
   const button = document.createElement('button');
   button.textContent = label;
   button.type = 'button';
   button.onclick = () => playFilm(kind);
   document.querySelector(target).append(button);
 }
 const bar = document.createElement('div');
 bar.id = 'filmBar';
 document.querySelector('#home .home-top').after(bar);
 addButton('#filmBar','Watch trailer · 40s','ad');
 addButton('#filmBar','Preview walkout · 15s','intro');
 addButton('#ofWelcome .actions','Watch trailer · 40s','ad');
 addButton('#ofRotateGate','Watch trailer · 40s','ad');
 document.querySelector('#preparedKickoff .primary').onclick = () => playFilm('intro', () => startMatch());
 const film = new URLSearchParams(location.search).get('film');
 if (film === 'ad' || film === 'intro') playFilm(film);
 else playFilm('ad', undefined, true);
})();

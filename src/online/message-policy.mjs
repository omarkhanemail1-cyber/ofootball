// Server-side boundary for future multiplayer. Accept only exact preset IDs.
// No client-supplied age, text or recipient can override these defaults.
const phrases = new Map([
  ['good-game', 'Good game!'],
  ['nice-pass', 'Nice pass!'],
  ['well-played', 'Well played!']
]);
export const defaultPrivacy = Object.freeze({
  freeText: false, directMessages: false, publicProfile: false,
  presetMessages: false
});
const denied = Object.freeze({ok:false, notice:'Message unavailable for privacy reasons.'});

// Normalize for rejection only. A transformed string never becomes an accepted ID.
export function normalizeMessage(raw){
  return typeof raw==='string'&&raw.length<=128
    ?raw.normalize('NFKC').toLowerCase().replace(/[\p{Cf}\p{M}]/gu,'').replace(/[@43015]/g,c=>({'@':'a',4:'a',3:'e',0:'o',1:'i',5:'s'})[c]).replace(/[^a-z]/g,'')
    :'';
}
function allowed(id){
 const value=normalizeMessage(id);
 return !/(kill|hurt|idiot|loser|stupid|hateyou|bully)/.test(value)&&phrases.has(id);
}

export function prepareMessage(id, sender = defaultPrivacy, recipient = defaultPrivacy) {
  if (sender?.presetMessages !== true || recipient?.presetMessages !== true ||
      !allowed(id)) return denied;
  return {ok:true, text:phrases.get(id)};
}

// The only outward payload is a server-owned phrase. Never serialize the
// original request or expose dependency failures to either participant.
export async function authorizePreset(id, loadPermissions, moderate, timeoutMs=1000) {
  if (!allowed(id) || typeof loadPermissions !== 'function' ||
      typeof moderate !== 'function') return denied;
  let timer;
  try {
    const check = async () => {
      const {sender,recipient,blocked} = await loadPermissions();
      if (blocked !== false) return denied;
      const message = prepareMessage(id,sender,recipient);
      if (!message.ok || await moderate(message.text) !== true) return denied;
      return message;
    };
    return await Promise.race([check(), new Promise(resolve=>{
      timer=setTimeout(()=>resolve(denied),timeoutMs);
    })]);
  } catch {
    return denied;
  } finally {
    clearTimeout(timer);
  }
}

export const presetList=Object.freeze([...phrases].map(([id,text])=>Object.freeze({id,text})));

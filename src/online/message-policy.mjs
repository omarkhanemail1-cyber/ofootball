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

export function prepareMessage(id, sender = defaultPrivacy, recipient = defaultPrivacy) {
  if (sender?.presetMessages !== true || recipient?.presetMessages !== true ||
      !phrases.has(id)) return denied;
  return {ok:true, text:phrases.get(id)};
}

// The only outward payload is a server-owned phrase. Never serialize the
// original request or expose dependency failures to either participant.
export async function authorizePreset(id, loadPermissions, moderate, timeoutMs=1000) {
  if (!phrases.has(id) || typeof loadPermissions !== 'function' ||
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

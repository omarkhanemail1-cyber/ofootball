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

import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultPrivacy, prepareMessage} from '../src/online/message-policy.mjs';
import {transferPrice} from '../src/systems/economy.mjs';

test('private by default, both trusted profiles must allow presets', () => {
  const enabled = {presetMessages:true};
  assert.ok(Object.isFrozen(defaultPrivacy));
  assert.ok(Object.values(defaultPrivacy).every(value=>value===false));
  for (const settings of [undefined, null, {}, defaultPrivacy]) {
    assert.equal(prepareMessage('good-game', settings, enabled).ok,false);
    assert.equal(prepareMessage('good-game', enabled, settings).ok,false);
  }
  assert.deepEqual(prepareMessage('good-game', enabled, enabled),{ok:true,text:'Good game!'});
});

test('no free text, secrets or untrusted fields escape the preset boundary', () => {
  const enabled = {presetMessages:true,freeText:true};
  for (const input of ['password: example','p a s s w o r d','contraseña','كلمة المرور',
    'good-game\u200b','good-game\nsecret','__proto__',null,{id:'nice-pass',text:'secret'}]) {
    assert.deepEqual(prepareMessage(input,enabled,enabled),
      {ok:false,notice:'Message unavailable for privacy reasons.'});
  }
});

test('approved 90–94 prices and neighbouring tiers', () => {
  for(let n=90;n<=94;n++)assert.deepEqual(transferPrice(n),{coins:5000000,tokens:300000});
  assert.equal(transferPrice(89).coins,1000000);
  assert.equal(transferPrice(95).coins,10000000);
});

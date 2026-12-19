import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authorizePreset} from '../src/online/message-policy.mjs';
import {transferPrice} from '../src/systems/economy.mjs';
test('only supported IDs pass including multilingual, contact and payment rejection cases',async()=>{
 const allowed={presetMessages:true};
 const permissions=()=>({sender:allowed,recipient:allowed,blocked:false});
 for(const id of ['good-game','well-played','nice-pass']){
  assert.equal((await authorizePreset(id,permissions,()=>true)).ok,true);
 }
 for(const raw of ['你好','joli tir','¡buen pase!','مرحبا','नमस्ते','⚽','a@example.test','٤١١١ ١١١١ ١١١١ ١١١١','4111-1111-1111-1111','nice-pass\u200b']){
  const r=await authorizePreset(raw,permissions,()=>true);
  assert.deepEqual(r,{ok:false,notice:'Message unavailable for privacy reasons.'});
 }
});
test('all approved prices from 60 through 89',()=>{
 for(const [min,max,coins,tokens] of [[60,69,25000,1500],[70,79,100000,6000],[80,84,500000,30000],[85,89,1000000,60000]]){
  for(let i=min;i<=max;i++)assert.deepEqual(transferPrice(i),{coins,tokens});
 }
});
import {purchase,release,legends} from '../src/systems/transfers.mjs';
test('coach trade is atomic and preserves currency',()=>{
 const wallet={tokens:300000,coins:0,signings:[]};
 const paid=purchase(wallet,legends[0],'tokens');
 assert.throws(()=>release(paid,'legend-0','legend-3'));
 const swap=release(paid,'legend-0','legend-1');
 assert.deepEqual(swap.signings,['legend-1']);
 assert.equal(release(swap,'legend-1').tokens,300000);
 assert.throws(()=>release({...paid,receipts:{}},'legend-0'));
 assert.throws(()=>release(release(paid,'legend-0'),'legend-0'));
});

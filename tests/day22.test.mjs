import {test} from 'node:test';
import assert from 'node:assert/strict';
import {snapshot,restore} from '../src/ui/friends.mjs';
import {normalizeMessage,authorizePreset} from '../src/online/message-policy.mjs';

test('backups exclude credentials and restore formation and match stats together',()=>{
 const db=new Map();
 const store={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
 db.set('of.auth.session','private');
 db.set('ofPersonalRecordsV1','{"xp":100}');
 db.set('ofMyClub','{"formation":"4-3-3","xi":{"Barcelona":[1,2,3]}}');
 db.set('ofSeason22','{"results":[{"homeGoals":2}]}');
 const data=snapshot(store);
 assert.ok(!JSON.stringify(data).includes('private'));
 db.clear();restore(store,data);
 assert.deepEqual(snapshot(store),data);
 assert.throws(()=>restore(store,{}));
});
test('normalized threats, harassment and disguised identifiers never enter preset delivery',async()=>{
 assert.equal(normalizeMessage('Ｂ\u200bullY'),'bully');
 assert.equal(normalizeMessage('1.d.1.0.t'),'idiot');
 for(const s of ['I will hurt you','ＩＤＩＯＴ','k1ll','l0ser','nice-\u200bpass','good-game\n']){
  let called=false;
  const result=await authorizePreset(s,()=>{called=true},()=>true);
  assert.equal(result.ok,false);assert.equal(called,false);
 }
});

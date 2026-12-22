import test from 'node:test';
import assert from 'node:assert/strict';
import {validBirthday} from '../src/ui/birthday.mjs';
import {legends,purchase,release} from '../src/systems/transfers.mjs';
import {matchReward,transferPrice} from '../src/systems/economy.mjs';

test('birthday limits follow local New Year and reject future dates',()=>{
 const eve=new Date(2026,11,31,23,59);
 assert.equal(validBirthday('1949-12-31',eve),false);
 assert.equal(validBirthday('1950-01-01',eve),true);
 assert.equal(validBirthday('2027-01-01',eve),false);
 assert.equal(validBirthday('2027-01-01',new Date(2027,0,1)),true);
});
test('every legend has a valid position, rating and reversible single purchase',()=>{
 for(const p of legends){
  assert.ok(['GK','DF','MF','FW'].includes(p.position));
  assert.ok(p.rating<=99);
  const price=transferPrice(p.rating);
  for(const currency of ['coins','tokens']){
   const wallet={...price,signings:[]};
   const bought=purchase(wallet,p,currency);
   assert.equal(bought[currency],0);
   assert.throws(()=>purchase(bought,p,currency));
   assert.equal(release(bought,p.id,null)[currency],price[currency]);
  }
 }
 assert.throws(()=>transferPrice(100));
 assert.deepEqual(['win','draw','loss'].map(matchReward),[500,200,0]);
});

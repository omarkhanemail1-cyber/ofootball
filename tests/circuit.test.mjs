import {test} from 'node:test';
import assert from 'node:assert/strict';
import {create,advance,fixtures} from '../src/competitions/circuit.mjs';
for(const count of [3,5,7,8,12,14,15,16,18,20,29,30]){
 const teams=Array.from({length:count},(_,i)=>'Club '+i);
 test(count+' team season and knockout',()=>{
  for(const cup of [true,false]){
   let state=create(teams,teams[2],cup);
   if(cup){
    assert.equal(advance(state,0,0).replay,true);
    assert.equal(advance(state,0,1,()=>0).done,true);
   }
   while(!state.done){
    assert.equal(fixtures(state)[0][0],teams[2]);
    state=advance(state,2,0,()=>1);
   }
   assert.equal(state.winner,teams[2]);
   assert.equal(new Set(state.results.map(m=>[m.home,m.away].sort().join('|'))).size,cup?count-1:count*(count-1)/2);
  }
 });
}

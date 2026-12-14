import test from 'node:test';
import assert from 'node:assert/strict';
import {authorizePreset} from '../src/online/message-policy.mjs';
import {controllerKeys} from '../src/input/controller.mjs';
import {fixtures,seasonState} from '../src/competitions/universe.mjs';
import {validBirthday} from '../src/ui/birthday.mjs';
import {transferPrice} from '../src/systems/economy.mjs';

test('all allowed league sizes play every pair once and finish',()=>{
  for(let n=2;n<=16;n++){
    const teams=Array.from({length:n},(_,i)=>'Team '+i);
    const games=fixtures(teams);
    assert.equal(new Set(games.map(g=>[g.home,g.away].sort().join('/'))).size,n*(n-1)/2);
    const results=games.map(g=>({...g,homeGoals:2,awayGoals:1}));
    const {next,rows}=seasonState({teams,results});
    assert.equal(next,undefined);
    assert.ok(rows.every(r=>r.played===n-1));
    assert.equal(rows.reduce((v,r)=>v+r.points,0),3*games.length);
  }
  assert.throws(()=>fixtures(['A','A']));
  assert.throws(()=>seasonState({teams:['A','B'],results:[{home:'B',away:'A'}]}));
});
test('calendar checks include leap centuries and future dates',()=>{
  const today=new Date(2026,11,13);
  for(const d of ['1950-01-01','2000-02-29','2026-12-13'])assert.ok(validBirthday(d,today));
  for(const d of ['1949-12-31','1900-02-29','2025-02-29','2026-12-14','2026-04-31',''])assert.ok(!validBirthday(d,today));
});
test('standard pad attack, defence, dead zone and disconnect',()=>{
  const pad={mapping:'standard',axes:[.1,-.6],buttons:[{pressed:true}]};
  assert.deepEqual([...controllerKeys(pad,false)],['ArrowUp','j']);
  assert.deepEqual([...controllerKeys(pad,true)],['ArrowUp','q']);
  pad.connected=false;
  assert.equal(controllerKeys(pad,true).size,0);
});
test('top tier keeps approved prices',()=>{
  for(let i=95;i<=99;i++)assert.deepEqual(transferPrice(i),{coins:10000000,tokens:600000});
  assert.throws(()=>transferPrice(100));
});
test('no verification codes or free text and no delivery on policy failure',async()=>{
  const profile={presetMessages:true};
  const load=()=>({sender:profile,recipient:profile,blocked:false});
  const allow=()=>true;
  const deny={ok:false,notice:'Message unavailable for privacy reasons.'};
  for(const id of ['123456','send your code','１２３４５６','رمز التحقق','good-game\u200b123456'])
    assert.deepEqual(await authorizePreset(id,load,allow),deny);
  for(const filter of [null,()=>false,()=>1,()=>{throw Error()},()=>new Promise(()=>{})])
    assert.deepEqual(await authorizePreset('good-game',load,filter,5),deny);
  assert.deepEqual(await authorizePreset('good-game',()=>({...load(),blocked:true}),allow),deny);
  assert.deepEqual(await authorizePreset('good-game',load,allow),{ok:true,text:'Good game!'});
});

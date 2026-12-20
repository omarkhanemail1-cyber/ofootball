import test from 'node:test';
import assert from 'node:assert/strict';
import {classics,legends,purchase} from '../src/systems/transfers.mjs';
import {validBirthday} from '../src/ui/birthday.mjs';
import {controllerKeys} from '../src/input/controller.mjs';

test('alternative payments debit exactly one approved balance and disallow duplicates',()=>{
 const records={coins:5000000,tokens:300000,signings:[]};
 const coins=purchase(records,legends[0],'coins');
 const tokens=purchase(records,legends[0],'tokens');
 assert.deepEqual([coins.coins,coins.tokens],[0,300000]);
 assert.deepEqual([tokens.coins,tokens.tokens],[5000000,0]);
 assert.throws(()=>purchase(tokens,legends[0],'coins'));
 assert.throws(()=>purchase(records,legends[3],'tokens'));
 assert.throws(()=>purchase(records,legends[0],'cash'));
 assert.deepEqual(records.signings,[]);
});
test('historical starters and exhibition slots',()=>{
 for(const match of classics)for(const team of match.teams)assert.equal(new Set(team.split('|')).size,11);
 for(const [position,capacity] of Object.entries({GK:1,DF:4,MF:3,FW:3}))
  assert.ok(legends.filter(l=>l.position===position).length<=capacity);
});
test('birthday validation rejects malformed input without storing it',()=>{
 for(const d of ['00-02-01','2024-02-30','2024-13-01','2023-02-29','2025-00-01'])assert.equal(validBirthday(d),false);
});
test('controller trigger, D-pad, shoot and release',()=>{
 const pad={mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:[1,7,14].includes(i)}))};
 assert.deepEqual([...controllerKeys(pad,false)],['ArrowLeft','k','Shift']);
 assert.equal(controllerKeys(null,false).size,0);
});

import {leaderboard} from '../src/systems/leaderboard.mjs';
test('leaderboard has no identity or free text, rejects malformed scores and caps entries',()=>{
 const entries=Array.from({length:20},(_,match)=>({match,scored:match,conceded:1,user:'private',text:'secret'}));
 entries.push({match:21,scored:'private',conceded:0});
 const top=leaderboard(entries);
 assert.equal(top.length,10);
 assert.deepEqual(top[0],{match:19,scored:19,conceded:1});
 assert.ok(!JSON.stringify(top).includes('private'));
});

test('top face button triggers skill in possession independently of sprint',()=>{
 const pad={mapping:'standard',axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===3}))};
 assert.deepEqual([...controllerKeys(pad,false)],['e']);
 assert.deepEqual([...controllerKeys(pad,true)],[]);
 pad.buttons[7].pressed=true;
 assert.deepEqual([...controllerKeys(pad,false)],['e','Shift']);
});

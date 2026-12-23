import test from 'node:test';
import assert from 'node:assert/strict';
import {quote} from '../src/systems/orders.mjs';
import {calendarEvents} from '../src/systems/events.mjs';
import {legends} from '../src/systems/transfers.mjs';
import {transferPrice} from '../src/systems/economy.mjs';
test('group orders use the price schedule, one per card, and atomic settlement',()=>{
 const ids=legends.slice(0,3).map(p=>p.id);
 const wallet={coins:15000000,signings:[]};
 const offer=quote(wallet,ids,'buy','coins',14999999);
 assert.equal(offer.matched,false);
 assert.equal(wallet.coins,15000000);
 const purchase=quote(wallet,ids,'buy','coins',15000000);
 assert.equal(purchase.matched,true);assert.equal(purchase.updated.coins,0);
 assert.throws(()=>quote(wallet,[ids[0],ids[0]],'buy','coins',null));
 assert.throws(()=>quote(wallet,[...ids,'legend-7'],'buy','coins',null));
 assert.throws(()=>quote(purchase.updated,ids,'sell','tokens',null));
 const sale=quote(purchase.updated,ids,'sell','coins',null);
 assert.equal(sale.total,15000000);assert.equal(sale.updated.coins,wallet.coins);
 assert.equal(sale.updated.signings.length,0);
 assert.equal(transferPrice(60).coins,25000);
});
test('calendar across civil, Chinese and Umm al-Qura boundaries',()=>{
 for(const [date,name] of [
  ['2026-12-25','Christmas'],['2026-04-05','Easter'],['2027-03-28','Easter'],
  ['2027-01-01','New Year'],['2028-01-01','New Year'],['2026-02-17','Lunar New Year'],
  ['2026-03-05','Ramadan'],['2026-03-21','Eid'],['2026-07-01','World Cup'],
  ['2026-01-09','Winter'],['2026-08-31','Summer']]){
  assert.ok(calendarEvents(new Date(date+'T12:00')).includes(name),name);
 }
 assert.ok(!calendarEvents(new Date(2027,6,1)).includes('World Cup'));
});
import {localTopic,reportFor} from '../src/systems/coach.mjs';
test('coach uses match evidence and rejects unapproved local model output',async()=>{
 const result=reportFor({home:'A',away:'B',homeGoals:1,awayGoals:3},{shots:6,passes:18,totalTime:100,homeTime:34});
 assert.equal(result.focus,'Defending');
 assert.match(result.summary,/34% possession/);
 let disposed=0;
 const model=answer=>({availability:async()=>'available',create:async()=>({prompt:async()=>answer,destroy(){disposed++}})});
 assert.equal(await localTopic('help','Passing','Shooting',model('Defending')),'Defending');
 assert.equal(await localTopic('help','Passing','Shooting',model('print arbitrary text')),null);
 assert.equal(disposed,2);
});

import {compareGames} from '../src/systems/coach.mjs';
test('compare match trends without retaining live stat references',()=>{
 const stats={shots:3,passes:10,totalTime:90,homeTime:31};
 const first=reportFor({home:'A',away:'B',homeGoals:0,awayGoals:1},stats);
 assert.match(first.reason,/34%/);
 assert.match(compareGames([first]),/two matches/);
 stats.shots=5;
 const last=reportFor({home:'C',away:'D',homeGoals:1,awayGoals:0},stats);
 assert.match(compareGames([first,last]),/shots \+2 · passes 0 · goals allowed -1/);
});

test('academy and premium signings follow the existing transfer tiers',async()=>{
 const {legends,purchase}=await import('../src/systems/transfers.mjs');
 for(const [rating,coins] of [[68,25000],[76,100000],[82,500000],[95,10000000]]){
  const player=legends.find(p=>p.rating===rating);
  const result=purchase({signings:[],coins},player,'coins');
  assert.equal(result.coins,0);
  assert.deepEqual(result.signings,[player.id]);
 }
});

import {matchTimeline,reviewMoments} from '../src/systems/coach.mjs';
test('coach can distinguish matches, cards and goals without holding replay frames',()=>{
 const events=[{minute:7,type:'yellow',side:'home',name:'Alex',clip:[1]},
 {minute:21,type:'goal',side:'away',name:'Sam',own:true}];
 const timeline=matchTimeline({home:'A',away:'B'},events);
 events.length=0;
 const games=[{title:'First',timeline},{title:'Next',timeline:[]}];
 assert.match(reviewMoments('who scored in match 1?',games),/21′ · B · Own goal · Sam/);
 assert.match(reviewMoments('cards game #1',games),/Yellow card · Alex.*block the passing lane/);
 assert.match(reviewMoments('show goals',games),/Next · No matching/);
 assert.equal(reviewMoments('passing',games),null);
 assert.ok(!JSON.stringify(timeline).includes('clip'));
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const file=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const rows=JSON.parse(file('src/rosters22.js').split('const roster22 = ')[1].trim().slice(0,-1));
test('13 Turkish squads and three World Cup squads have distinct shirts, field positions and two kit colours',()=>{
 const all=Object.values(rows);
 assert.equal(all.filter(r=>r.source.startsWith('tur.1/')).length,13);
 assert.equal(all.filter(r=>r.source.startsWith('fifa.world/')).length,3);
 for(const [team,r] of Object.entries(rows)){
  assert.equal(new Set(r.kit).size,2);
  assert.ok(r.kit.every(c=>/^[a-f0-9]{6}$/.test(c)));
  assert.equal(new Set(r.players.map(p=>p.split(' ')[0])).size,r.players.length,team);
  for(const [role,n] of Object.entries({GK:1,DF:4,MF:3,FW:3}))
   assert.ok(r.players.filter(p=>p.split(' ')[1]===role).length>=n,team+' '+role);
 }
});
test('no mandatory ad network or interstitial on startup, kick-off or full time',()=>{
 for(const path of ['index.html','src/intro.js','src/game.js','src/ui/season.mjs'])
  assert.doesNotMatch(file(path),/adsbygoogle|doubleclick\.net|googlesyndication|showInterstitial/i);
});

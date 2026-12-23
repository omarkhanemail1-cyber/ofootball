import {standings} from '../systems/standings.mjs';

// Single round robin. Rotate around slot zero so no opponent plays twice per round.
export function calendar(teams){
 const ring=teams.slice(),rounds=[];
 if(ring.length%2)ring.push(null);
 for(let i=1;i<ring.length;i++){
  const pairs=[];
  for(let j=0;j<ring.length/2;j++){
   const pair=[ring[j],ring[ring.length-1-j]];
   if(!pair.includes(null))pairs.push(pair);
  }
  rounds.push(pairs);
  ring.splice(1,0,ring.pop());
 }
 return rounds;
}
export function create(teams,club,cup){
 if(!teams.includes(club)||new Set(teams).size!==teams.length||teams.length<2)throw Error('Invalid field');
 const field=[club,...teams.filter(t=>t!==club)];
 return {club,cup,field,round:0,results:[],done:false,winner:null};
}
export function fixtures(s){
 if(s.done)return [];
 if(!s.cup){
  const rounds=calendar(s.field);
  // Slot zero rests first in odd leagues. Simulate that bye alongside its first match.
  return s.field.length%2&&s.round===0 ? [...rounds[1],...rounds[0]] : rounds[s.round];
 }
 // Give byes to the end of the draw before the next power of two.
 const count=s.field.length-2**Math.floor(Math.log2(s.field.length-1));
 return Array.from({length:count},(_,i)=>s.field.slice(2*i,2*i+2));
}
export function advance(s,h,a,goals){
 const games=fixtures(s);
 if(!games.length||![h,a].every(x=>Number.isInteger(x)&&x>=0))throw Error('Invalid result');
 if(s.cup&&h===a)return {...s,replay:true};
 const alive=[];
 const results=s.results.slice();
 for(const [home,away] of games){
  const user=home===s.club;
  const homeGoals=user?h:goals(home,away),awayGoals=user?a:goals(away,home);
  results.push({home,away,homeGoals,awayGoals});
  if(s.cup)alive.push(homeGoals===awayGoals?(goals(home,away)>=goals(away,home)?home:away):homeGoals>awayGoals?home:away);
 }
 const round=s.round+(!s.cup&&s.field.length%2&&s.round===0?2:1);
 if(s.cup){
  alive.push(...s.field.slice(games.length*2));
  const done=alive.length===1||!alive.includes(s.club);
  return {...s,field:alive,results,round,done,replay:false,winner:alive.length===1?alive[0]:null};
 }
 const done=round===calendar(s.field).length;
 return {...s,results,round,done,winner:done?standings(s.field,results)[0].team:null};
}

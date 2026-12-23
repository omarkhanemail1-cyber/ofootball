import {transferPrice} from './economy.mjs';

// Work on a copy. The caller persists the whole record before replacing it.
export function purchase(records,player,currency) {
  if (!['coins','tokens'].includes(currency)) throw Error('Select a currency.');
  const price=transferPrice(player.rating)[currency];
  const balance=records[currency];
  if (records.signings.includes(player.id)) throw Error('Already signed.');
  if (!Number.isSafeInteger(balance) || balance<price) throw Error('Insufficient balance.');
  return {...records,receipts:{...records.receipts,[player.id]:currency},[currency]:balance-price,signings:[...records.signings,player.id]};
}

export const legends=[
  ['Xavi','MF',94],['Andrés Iniesta','MF',94],['Carles Puyol','DF',92],
  ['Ronaldinho','FW',96],['Thierry Henry','FW',94],['Zinédine Zidane','MF',96],
  ['Gianluigi Buffon','GK',94],['Paolo Maldini','DF',95],
  ['Nico Vale','DF',68],['Ravi Pine','DF',76],['Sol Fern','FW',82]
].map(([name,position,rating],i)=>({name,position,rating,id:'legend-'+i}));

// Matchday starters, in positional order. Ratings are game estimates.
export const classics=[
  {year:2009,opponent:'Manchester United',teams:[
    'Víctor Valdés|Carles Puyol|Yaya Touré|Gerard Piqué|Sylvinho|Xavi|Sergio Busquets|Andrés Iniesta|Lionel Messi|Samuel Eto’o|Thierry Henry',
    'Edwin van der Sar|John O’Shea|Rio Ferdinand|Nemanja Vidić|Patrice Evra|Anderson|Michael Carrick|Ryan Giggs|Park Ji-sung|Cristiano Ronaldo|Wayne Rooney']},
  {year:2015,opponent:'Juventus',teams:[
    'Marc-André ter Stegen|Dani Alves|Gerard Piqué|Javier Mascherano|Jordi Alba|Ivan Rakitić|Sergio Busquets|Andrés Iniesta|Lionel Messi|Luis Suárez|Neymar',
    'Gianluigi Buffon|Stephan Lichtsteiner|Andrea Barzagli|Leonardo Bonucci|Patrice Evra|Claudio Marchisio|Andrea Pirlo|Paul Pogba|Arturo Vidal|Carlos Tevez|Álvaro Morata']}
];

// Return in the original payment currency only. Older saves have no proof of currency.
export function release(records,id,replacement){
 const player=legends.find(p=>p.id===id),currency=records.receipts?.[id];
 if(!player||!records.signings.includes(id)||!['coins','tokens'].includes(currency))throw Error('No purchase receipt for this legend.');
 const balance=records[currency]+transferPrice(player.rating)[currency];
 if(!Number.isSafeInteger(balance))throw Error('Invalid balance.');
 const receipts={...records.receipts};
 delete receipts[id];
 const updated={...records,receipts,[currency]:balance,signings:records.signings.filter(v=>v!==id)};
 if(!replacement)return updated;
 if(replacement===id)throw Error('Select a different player.');
 const target=legends.find(p=>p.id===replacement);
 if(!target)throw Error('Invalid player.');
 return purchase(updated,target,currency);
}

import {legends,purchase,release} from './transfers.mjs?v=48';
import {transferPrice} from './economy.mjs';

// Fixed-price local orders. Each squad slot can own one copy of a legend.
export function quote(records,ids,side,currency,limit){
 if(!ids.length||new Set(ids).size!==ids.length||!['buy','sell'].includes(side))throw Error('Choose distinct players.');
 if(!['coins','tokens'].includes(currency))throw Error('Choose a currency.');
 let updated=records;
 const fills=ids.map(id=>{
  const p=legends.find(player=>player.id===id);
  if(!p)throw Error('Unknown player.');
  const unit=transferPrice(p.rating)[currency];
  if(side==='sell'&&records.receipts?.[id]!==currency)throw Error('Sell in the purchase currency.');
  updated=side==='buy'?purchase(updated,p,currency):release(updated,id,null);
  return {id,name:p.name,currency,unit,side};
 });
 const total=fills.reduce((sum,f)=>sum+f.unit,0);
 if(limit!==null&&(!Number.isSafeInteger(limit)||limit<0))throw Error('Enter a whole number.');
 return {fills,total,updated,matched:limit===null||(side==='buy'?limit>=total:limit<=total)};
}

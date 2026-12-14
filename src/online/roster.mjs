import {readFileSync} from 'node:fs';
import {matchPhrases} from './match-phrases.mjs';
import {presetList} from './message-policy.mjs';

// Only the trusted match host can publish this file. Re-read on delivery
// so removal, mute or revocation takes effect even during moderation.
export function rosterPhrases(file){
 if(!file)return undefined;
 return matchPhrases({
  membership(account){
   try{
    const entries=JSON.parse(readFileSync(file,'utf8'));
    if(!Object.hasOwn(entries,account))return;
    const entry=entries[account];
    if(typeof entry?.id!=='string'||!Number.isSafeInteger(entry.ends)||
       !/^[0-9a-f]{64}$/.test(entry.opponent))return;
    return entry;
   }catch{return undefined;}
  },
  moderate:text=>presetList.some(p=>p.text===text)
 });
}

import {KokoroTTS} from 'kokoro-js';
import fs from 'node:fs';
const lines=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const tts=await KokoroTTS.from_pretrained(process.cwd()+'/model',{dtype:'q8',device:'cpu'});
fs.mkdirSync('studio',{recursive:true});
for(const [i,[t,line]] of lines.entries()){
 const path='studio/'+i+'.wav';
 if(fs.existsSync(path))continue;
 const audio=await tts.generate(line,{voice:'bm_george',speed:i===21||i===22?.94:1.12});
 await audio.save(path);console.log(i,t,audio.audio.length/24000);
}

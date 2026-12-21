import {KokoroTTS} from 'kokoro-js';
const voice=await KokoroTTS.from_pretrained(process.cwd()+'/model',{dtype:'q8',device:'cpu'});
const lines=['One last chance!','What a ball!','He’s through!','He hits it!','Goal!','Oh, what a finish!','Just listen to that roar!','The wait is over.','Here we go!','Oh, what an ankle breaker!','Oh, what a bicycle!','Back across the box!','Ice cold.'];
for(const [i,text] of lines.entries()){
 const wav=await voice.generate(text,{voice:"bm_george",speed:i===4?.65:i<7||i>=9?1.13:1.04});
 await wav.save(i+'.wav');console.log(text,wav.audio.length/24000);
}

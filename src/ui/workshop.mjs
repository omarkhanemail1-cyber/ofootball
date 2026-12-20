import {freeKick} from './set-piece.mjs';
import {classics} from '../systems/transfers.mjs?v=26';
export function workshop({panel,button,add,read,save,dialog,reveal}){
 const body=panel('Football studio');
 function mode(label,open){
  button(body,label,()=>{
   const box=panel(label);
   button(box,'← Studio',()=>workshop({panel,button,add,read,save,dialog,reveal}));
   open(box);
  });
 }
 function select(parent,label,values){
  const el=add(add(parent,'label',label+' '),'select');
  for(const val of values)el.add(new Option(val,val));
  return el;
 }
 function load(key,fallback){
  try{return JSON.parse(read(key))??fallback}catch{return fallback}
 }
 function persist(key,data){save(key,JSON.stringify(data))}
 mode('Free kick training',box=>freeKick({box,button,add}));
 mode('Football laboratory',box=>{
  const canvas=add(box,'canvas');canvas.width=900;canvas.height=350;
  const ctx=canvas.getContext('2d');
  const controls=[];
  for(const [name,min,max,step,value] of [['Gravity (m/s²)',2,20,.5,9.8],['Launch speed (m/s)',10,42,1,28],['Angle (°)',8,70,1,26],['Bounce (%)',0,90,5,45],['Pitch (m)',60,150,5,105]]){
   const label=add(box,'label',name+' '),input=add(label,'input'),v=add(label,'span');
   Object.assign(input,{type:'range',min,max,step,value});v.textContent=input.value;
   input.oninput=()=>{v.textContent=input.value;reset()};controls.push(input);
  }
  let x,y,vx,vy,run=false,prev=0;
  const output=add(box,'output');
  function reset(){
   const [g,speed,angle]=controls.map(c=>+c.value);
   x=0;y=0;vx=speed*Math.cos(angle*Math.PI/180);vy=speed*Math.sin(angle*Math.PI/180);run=false;
   output.textContent='First landing at '+(2*vx*vy/g).toFixed(1)+' m';
  }
  function draw(t){
   if(!dialog.open||!canvas.isConnected)return;
   const dt=Math.min(.04,(t-prev)/1000);prev=t;
   const [g,,,bounce,length]=controls.map(c=>+c.value);
   if(run){
    x+=vx*dt;y+=vy*dt-g*dt*dt/2;vy-=g*dt;
    if(y<=0&&vy<0){y=0;vy=-vy*bounce/100;vx*=.78;if(vy<.8)run=false}
    if(x>=length){run=false;x=length}
    output.textContent=x.toFixed(1)+' m · height '+y.toFixed(1)+' m'+(run?'':x===length?' · Across the line':' · At rest');
   }
   const scale=Math.min(845/length,260/Math.max(30,y+2));
   ctx.fillStyle='#12354d';ctx.fillRect(0,0,900,350);ctx.fillStyle='#19845a';ctx.fillRect(20,300,length*scale,38);
   ctx.fillStyle='#fff';ctx.fillRect(20+length*scale,263,4,37);
   ctx.beginPath();ctx.arc(20+x*scale,290-y*scale,10,0,7);ctx.fill();
   requestAnimationFrame(draw);
  }
  button(box,'Launch ball',()=>{reset();run=true});button(box,'Reset',reset);reset();requestAnimationFrame(draw);
 });
 mode('Referee mode',box=>{
  const incidents=[
   ['A tackle inside the area stops a clear chance.','The defender makes a genuine attempt for the ball, trips the striker and denies an obvious goal.','Penalty','Yellow'],
   ['A shot hits a defender in the box.','The defender deliberately punches the ball off the goal line.','Penalty','Red'],
   ['Two players collide near halfway.','A shoulder challenge is fair and the ball is within playing distance.','Play on','None'],
   ['A winger goes down just outside the box.','A late, reckless tackle catches the ankle outside the penalty area.','Free kick','Yellow'],
   ['A player falls in midfield.','A two-footed lunge with excessive force endangers the opponent.','Free kick','Red']
  ];
  const issue=add(box,'h3'),review=add(box,'p');
  let i=0,points=0;
  const verdict=select(box,'Decision',['Play on','Penalty','Free kick']);
  const card=select(box,'Card',['None','Yellow','Red']);
  const replay=button(box,'VAR · Inspect incident',()=>{review.textContent=incidents[i][1]});
  const report=add(box,'output');
  const submit=button(box,'Give decision',()=>{
   const [,details,call,colour]=incidents[i++];
   const correct=call===verdict.value&&colour===card.value;
   points+=Number(correct);report.textContent=(correct?'Correct. ':'Review. ')+details+' '+call+' · '+colour+' · '+points+'/'+i;
   next();
  });
  function next(){
   issue.textContent=incidents[i]?.[0]||'Full time · '+points+' / '+incidents.length;
   review.textContent='';submit.disabled=replay.disabled=i===incidents.length;
  }
  button(box,'New assessment',()=>{i=points=0;report.textContent='';next()});next();
 });
 mode('One player · One life',box=>{
  const key='ofSingleCareer',state=load(key,{age:16,skill:55,fitness:90,appearances:0,goals:0});
  const summary=add(box,'h3'),report=add(box,'output');
  const choices=add(box,'div');
  function draw(){
   const {age,skill,fitness,appearances,goals}=state;
   const role=age>=36?'Retired':age<19?'Academy':skill<70?'Reserves':skill<86?'First team':'Captain';
   summary.textContent=role+' · Age '+age+' · Rating '+skill+' · Fitness '+fitness+'%';
   report.textContent=appearances+' appearances · '+goals+' goals. '+(state.last||'Choose a focus for your season.');
   choices.replaceChildren();
   if(age>=36){button(choices,'Start another career',()=>{save(key,'null');workshop({panel,button,add,read,save,dialog,reveal})});return}
   for(const [plan,improve,recover,minutes] of [['Train hard',4,-16,12],['Play regularly',2,-9,30],['Recover',1,30,8]]){
    button(choices,plan,()=>{
     const games=Math.floor(minutes*fitness/100);
     const scored=Math.round(games*(skill/170)*(.7+Math.random()*.6));
     state.skill=Math.min(99,skill+improve-(age>=31?4:0));
     state.age++;state.fitness=Math.min(100,Math.max(15,fitness+recover));
     state.appearances+=games;state.goals+=scored;state.last=plan+' · '+games+' matches and '+scored+' goals last season.';
     persist(key,state);draw();
    });
   }
  }
  draw();
 });
 mode('Classic fixtures',box=>{
  const year=select(box,'Year',classics.map(x=>x.year));
  const team=select(box,'Play as',[]);
  const update=()=>{team.replaceChildren();for(const club of ['Barcelona',classics[year.selectedIndex].opponent])team.add(new Option(club,club))};
  year.onchange=update;update();
  button(box,'Play classic',()=>{
   const names=[...team.options].map(o=>o.value+' '+year.value);
   homeClub=names[team.selectedIndex];awayClub=names[1-team.selectedIndex];dialog.close();selectBestKits();startMatch();
  });
 });
 mode('Club rivalries',box=>{
  const key='ofRivals',teams=[...new Set(Object.values(LEAGUES).flat())].sort();
  const a=select(box,'Home',teams),b=select(box,'Rival',teams);b.selectedIndex=1;
  const saved=load(key,[]),list=add(box,'div'),status=add(box,'output');
  function showList(){
   list.replaceChildren();
   saved.forEach(([x,y],i)=>{
    const row=add(list,'div');
    button(row,x+' vs '+y,()=>{dialog.close();homeClub=x;awayClub=y;selectBestKits();startMatch()});
    button(row,'Remove',()=>{saved.splice(i,1);persist(key,saved);showList()});
   });
  }
  button(box,'Save rivalry',()=>{
   if(a.value===b.value||saved.some(pair=>pair.includes(a.value)&&pair.includes(b.value))){status.textContent='Choose two different teams or a new pairing.';return}
   saved.push([a.value,b.value]);persist(key,saved);showList();status.textContent='Rivalry saved.';
  });showList();
 });
 mode('National team editor',box=>{
  const list=LEAGUES['Custom countries']||[];
  button(box,'Create a country',()=>{reveal('universe','Football Universe');document.querySelector('#universe details').open=true});
  if(!list.length){add(box,'p','Create a country in Football Universe, then return to edit its squad, colours and anthem.');return}
  const country=select(box,'Country',list),editor=add(box,'section');
  function edit(){
   editor.replaceChildren();const name=country.value;
   const data=load('ofNationalDesigns',{}),d=data[name]||{};
   const flag=add(editor,'div');flag.style.cssText='width:135px;height:84px;margin:10px;border:1px solid #fff';
   const pattern=select(editor,'Flag',['Horizontal','Vertical','Diagonal']);pattern.value=d.pattern||'Horizontal';
   const colours=['Shirt','Trim','Third stripe'].map((label,i)=>{
    const c=add(add(editor,'label',label),'input');c.type='color';c.value=d.colours?.[i]||('#'+ofNationalColors[name][i]);return c;
   });
   function paint(){
    const [a,b,c]=colours.map(x=>x.value);
    flag.style.background='linear-gradient('+[180,90,135][pattern.selectedIndex]+'deg,'+a+' 33%,'+b+' 33% 66%,'+c+' 66%)';
   }
   pattern.onchange=paint;colours.forEach(x=>x.oninput=paint);paint();
   const notes=['C','D','E','F','G','A','B','C5'];
   const tune=[0,2,4,7,5,4,1,0].map((v,i)=>{const n=select(editor,'',notes);n.setAttribute('aria-label','Anthem note '+(i+1));n.selectedIndex=d.tune?.[i]??v;return n});
   button(editor,'Play anthem',()=>{
    const ac=new AudioContext();ac.resume();
    tune.forEach((n,i)=>{
     const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.29;
     osc.frequency.value=[262,294,330,349,392,440,494,523][n.selectedIndex];
     gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.12,t+.035);gain.gain.exponentialRampToValueAtTime(.001,t+.27);
     osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+.28);
     if(i===7)osc.onended=()=>ac.close();
    });
   });
   add(editor,'p','Fictional squad names only. Names stay in this browser.');
   const players=officialClubRows[name].split('|').map((row,i)=>{
    const [no,role,...parts]=row.split(' '),line=add(editor,'div');
    const pos=select(line,no,['GK','DF','MF','FW']);pos.value=role;
    const field=add(line,'input');field.maxLength=38;field.value=parts.join(' ');field.setAttribute('aria-label','Player '+no);
    return {no,pos,field};
   });
   const result=add(editor,'output');
   button(editor,'Save team',()=>{
    const design={pattern:pattern.value,colours:colours.map(c=>c.value),tune:tune.map(n=>n.selectedIndex),rows:players.map(p=>p.no+' '+p.pos.value+' '+p.field.value.trim())};
    if(!applyDesign(name,design)){result.textContent='Use letters and spaces in each name and include a goalkeeper.';return}
    data[name]=design;persist('ofNationalDesigns',data);result.textContent='Updated squad and kit for '+name;
   });
  }
  country.onchange=edit;edit();
 });
}
function applyDesign(name,d){
 if(!LEAGUES['Custom countries']?.includes(name)||d?.colours?.length!==3||!d.colours.every(x=>/^#[a-f0-9]{6}$/i.test(x))||
    d.rows?.length!==18||!d.rows.every((s,i)=>s.startsWith((i+1)+' ')&&/^\d+ (GK|DF|MF|FW) [\p{L} .’'\d-]{1,38}$/u.test(s))||!d.rows.some(s=>s.includes(' GK ')))return false;
 const [a,b,c]=d.colours;
 ofNationalColors[name]=[a,b,c,b].map(v=>v.slice(1));COLORS[name]=[a,b];officialClubRows[name]=d.rows.join('|');return true;
}
try{for(const [name,d] of Object.entries(JSON.parse(localStorage.getItem('ofNationalDesigns')||'{}')))applyDesign(name,d)}catch{}

(()=>{const $=id=>document.getElementById(id),countries=['Spain','Brazil','Argentina','France','Germany','Portugal','Canada','England'],flags=['🇪🇸','🇧🇷','🇦🇷','🇫🇷','🇩🇪','🇵🇹','🇨🇦','🏴'];const add=(p,t,v)=>{const e=document.createElement(t);e.textContent=v;p.append(e);return e};for(const id of ['ofNationA','ofNationB'])countries.forEach((n,i)=>{const o=add($(id),'option',flags[i]+' '+n);o.value=n});$('ofNationB').selectedIndex=1;$('ofFriendly').onclick=()=>{if($('ofNationA').value===$('ofNationB').value)return;show('leagues');homeClub=$('ofNationA').value;awayClub=$('ofNationB').value;setupKits();show('kits')};
for(let i=1;i<=11;i++)add($('ofCaptain'),'option',String(i));let drill='',attempts=0,hits=0;function drillView(){ $('ofDrillResult').textContent=drill+' · '+hits+'/'+attempts+' successful';}
$('ofDrillStart').onclick=()=>{drill=$('ofDrill').value;attempts=hits=0;drillView()};$('ofDrillTry').onclick=()=>{if(!drill||attempts>=5)return;attempts++;const target=Math.floor(Math.random()*3);if(Number($('ofDirection').value)===target)hits++;drillView();
 $('ofDrillResult').textContent+=' · Target '+['Left','Centre','Right'][target]+(attempts===5?' · Complete':'')};
const defaults=['w','a','s','d'],vectors=[[0,-2.2],[-2.2,0],[0,2.2],[2.2,0]];let assigned=defaults.slice();
$('ofApplyKeys').onclick=()=>{const next=['Up','Left','Down','Right'].map(d=>$('ofKey'+d).value.trim().toLowerCase());if(next.some(k=>!/^[a-z]$/.test(k)||'jklqe'.includes(k))||new Set(next).size!==4){$('ofKeyStatus').textContent='Use four different letters, excluding J K L Q E.';return}heldMovement.clear();assigned.forEach(k=>delete keys[k]);next.forEach((k,i)=>keys[k]=vectors[i]);assigned=next;$('ofKeyStatus').textContent='Movement: '+next.join(' / ').toUpperCase()+'; arrow keys still work.'};
function refreshCaptain(){
 const slot=Number($('ofCaptain').value)-1;
 const captain=bigIdentity(slot);
 $('ofCaptainDisplay').textContent='Captain · '+captain.name+' #'+captain.number;
 for(let i=0;i<11;i++){
  const el=$('p'+i);
  if(!el)continue;
  if(i===slot)el.dataset.captain='true';
  else delete el.dataset.captain;
 }
}
window.addEventListener('of-substitution',refreshCaptain);
$('ofCaptain').addEventListener('change',()=>{if(players.length===22)refreshCaptain();});
const reset=resetMatch;resetMatch=function(){const result=reset.apply(this,arguments);refreshCaptain();$('ofMOTM').textContent='';for(let i=0;i<11;i++){const p=$('p'+i);if(p){p.style.setProperty('--boot',$('ofBoot').value);}}$('ofFlags').textContent=[homeClub,awayClub].map(n=>flags[countries.indexOf(n)]||'').join('  ');return result};
$('ofBracket').onclick=()=>{const names=Object.values(LEAGUES).flat().filter((n,i,a)=>a.indexOf(n)===i);for(let i=names.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[names[i],names[j]]=[names[j],names[i]]} $('ofBracketResult').textContent='Semifinal draw: '+names[0]+' vs '+names[1]+' / '+names[2]+' vs '+names[3]+' (draw only)'};
})();
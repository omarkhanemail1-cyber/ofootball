// The preview is a plan view. Stadium3d reuses its existing meshes and materials.
export function stadiumBuilder({section,add,button,read,save}){
 const panel=section(3,'Stadium builder');
 add(panel,'p','Choose the upper stand, canopy and LED colours for this device. Pitch dimensions stay fixed.');
 const canvas=add(panel,'canvas');
 canvas.width=560;canvas.height=320;
 canvas.style.cssText='display:block;width:min(100%,560px);margin:10px auto';
 canvas.setAttribute('aria-label','Top view of the pitch, seating bowl, canopy and lighting');
 const defaults={stands:'#244b91',roof:'#263143',lights:'#40debb'};
 const stored=read('ofBowl',null);
 const fields={};
 const ctx=canvas.getContext('2d');
 for(const [key,text] of Object.entries({stands:'Seats',roof:'Roof',lights:'LED boards'})){
  const input=fields[key]=add(add(panel,'label',text+' '),'input');
  input.type='color';
  input.value=/^#[0-9a-f]{6}$/i.test(stored?.[key])?stored[key]:defaults[key];
  input.oninput=preview;
 }
 const upgrade=add(panel,'select');
 upgrade.setAttribute('aria-label','Stadium configuration');
 for(const item of ['Original','LED pitch boards','LED boards + extended roof'])upgrade.add(new Option(item));
 upgrade.onchange=preview;
 function preview(){
  ctx.fillStyle='#0a1825';ctx.fillRect(0,0,560,320);
  for(const [rx,ry,colour] of [[275,156,fields.roof.value],[upgrade.selectedIndex===2?232:255,upgrade.selectedIndex===2?125:140,fields.stands.value]]){
   ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(280,160,rx,ry,0,0,2*Math.PI);ctx.fill();
  }
  ctx.fillStyle=upgrade.selectedIndex?fields.lights.value:'#152538';ctx.fillRect(146,70,268,180);
  ctx.fillStyle='#207844';ctx.fillRect(150,74,260,172);
  ctx.strokeStyle='white';ctx.lineWidth=2;ctx.strokeRect(154,78,252,164);
  ctx.beginPath();ctx.moveTo(280,78);ctx.lineTo(280,242);ctx.stroke();
  ctx.beginPath();ctx.arc(280,160,22,0,Math.PI*2);ctx.stroke();
  ctx.strokeRect(154,112,40,96);ctx.strokeRect(366,112,40,96);
 }
 const output=add(panel,'output');
 panel.ontoggle=()=>{
  const control=document.getElementById('stadiumUpgrade');
  upgrade.selectedIndex=control?.selectedIndex??0;
  preview();
 };
 button(panel,'Apply stadium',()=>{
  const colours=Object.fromEntries(Object.entries(fields).map(([key,input])=>[key,input.value]));
  const control=document.getElementById('stadiumUpgrade');
  if(!control){output.value='The 3D renderer is unavailable.';return;}
  control.selectedIndex=upgrade.selectedIndex;
  control.dispatchEvent(new Event('change'));
  window.dispatchEvent(new CustomEvent('of-stadium',{detail:colours}));
  output.value=save('ofBowl',colours)?'Saved locally':'Applied for this session';
 });
 button(panel,'Restore preview defaults',()=>{
  for(const [key,input] of Object.entries(fields))input.value=defaults[key];
  upgrade.selectedIndex=0;preview();
 });
 preview();
}

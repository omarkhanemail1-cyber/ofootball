(async()=>{
const field=document.getElementById('field'),world=document.getElementById('ofWorld3'),match=document.getElementById('match'),tools=document.getElementById('ofMatchTools');
const note=document.createElement('p');note.textContent='Loading 3D renderer…';tools.append(note);
try{
const T=await import('../assets/vendor/three/build/three.module.min.js');
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.domElement.dataset.stadium='true';renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none';field.append(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x8199b6);scene.fog=new T.Fog(0x8199b6,100,220);
const camera=new T.PerspectiveCamera(52,1,.1,12000),mat=(color)=>new T.MeshStandardMaterial({color,roughness:.8});
function mesh(g,m,x,y,z,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const grass=[mat(0x1b6032),mat(0x26723c)],white=mat(0xf5f5e9),concrete=mat(0x48576b),seat=mat(0x244b91),dark=mat(0x263143);
box(125,.4,88,concrete,0,-.35,0);for(let i=0;i<10;i++)box(10.5,.08,68,grass[i%2],-47.25+i*10.5,0,0);
function mark(x,z,w,d){box(w,.018,d,white,x,.06,z)}
mark(0,-34,105,.13);mark(0,34,105,.13);mark(-52.5,0,.13,68);mark(52.5,0,.13,68);mark(0,0,.13,68);
const ring=mesh(new T.RingGeometry(9.05,9.18,64),white,0,.07,0);ring.rotation.x=-Math.PI/2;
 // Regulation penalty arcs: 9.15 m from each penalty mark, outside the box.
 for(const sign of [-1,1]){const angle=Math.acos(5.5/9.15);const center=sign*41.5;const start=sign===1?Math.PI-angle:-angle;const arc=mesh(new T.RingGeometry(9.09,9.21,48,1,start,2*angle),white,center,.075,0);arc.rotation.x=-Math.PI/2;const spot=mesh(new T.CircleGeometry(.11,20),white,center,.075,0);spot.rotation.x=-Math.PI/2;}
 // Broadcast camera rigs behind both goals and along touchlines.
 for(const [x,z] of [[-57,-10],[-57,10],[57,-10],[57,10],[-30,-38],[30,-38],[-30,38],[30,38],[-45,-39],[45,-39],[-45,39],[45,39],[0,39],[0,-41],[-58,22],[58,-22]]){const rig=new T.Group();scene.add(rig);rig.position.set(x,0,z);rig.rotation.y=Math.atan2(-x,-z);for(const a of [0,2.094,4.189]){const leg=box(.09,1.5,.09,dark,Math.sin(a)*.32,.7,Math.cos(a)*.32,rig);leg.rotation.z=Math.sin(a)*.35;}box(.65,.42,.85,dark,0,1.55,0,rig);const lens=mesh(new T.CylinderGeometry(.19,.22,.35,12),dark,0,1.55,.57,rig);lens.rotation.x=Math.PI/2;box(.15,.12,.16,mat(0xff3333),0,1.82,0,rig);}

for(const sign of [-1,1]){for(const [depth,width] of [[16.5,40.32],[5.5,18.32]]){mark(sign*(52.5-depth/2),width/2,depth,.13);mark(sign*(52.5-depth/2),-width/2,depth,.13);mark(sign*(52.5-depth),0,.13,width)}const gx=sign*52.5;for(const z of [-3.66,3.66]){box(.12,2.44,.12,white,gx,1.22,z);box(1.8,.08,.08,white,gx+sign*.9,2.44,z)}box(.12,.12,7.32,white,gx,2.44,0);for(let j=0;j<=12;j++)box(.025,2.44,.025,white,gx+sign*1.8,1.22,-3.66+j*.61);for(let j=0;j<=5;j++)box(.025,.025,7.32,white,gx+sign*1.8,j*.488,0)}
for(const sign of [-1,1])for(let row=0;row<7;row++){box(122,1.1,2.4,row%2?seat:concrete,0,.55+row*.95,sign*(40+row*2.4));box(2.4,1.1,78,row%2?seat:concrete,sign*(59+row*2.4),.55+row*.95,0)}
// Rounded continuous stadium bowl and canopy, outside the rectangular playing area.
function ovalBand(rx,rz,width,y,material){const shape=new T.Shape();shape.absellipse(0,0,rx+width,rz+width,0,Math.PI*2,false,0);const hole=new T.Path();hole.absellipse(0,0,rx,rz,0,Math.PI*2,true,0);shape.holes.push(hole);const o=mesh(new T.ShapeGeometry(shape,96),material,0,y,0);o.rotation.x=-Math.PI/2;return o;}
const bowlMat=new T.MeshStandardMaterial({color:0x244b91,side:T.DoubleSide});const canopyMat=new T.MeshStandardMaterial({color:0x263143,side:T.DoubleSide});
// Continuous sold-out bowl with enclosed roof.
const megaRows=36, megaSeats=480;
for(let row=0;row<megaRows;row++){ovalBand(88+row*1.65,66+row*1.65,1.8,1.2+row*1.35,bowlMat);}
const roof=ovalBand(140,118,12,65,canopyMat);
// Optional cosmetic upgrades, independent of the currency system.
const ribbonMat=new T.MeshStandardMaterial({color:0x40debb,emissive:0x126b60});
const ribbons=new T.Group();
scene.add(ribbons);
for(const side of [-1,1]){
 box(108,.65,.15,ribbonMat,0,.48,side*37,ribbons);
 for(const z of [-20,20])box(.15,.65,29,ribbonMat,side*56,.48,z,ribbons);
}
const extension=ovalBand(124,102,16,65,canopyMat);
const upgradeLabel=document.createElement('label');
upgradeLabel.textContent='Stadium upgrades ';
const upgrade=document.createElement('select');
upgrade.id='stadiumUpgrade';
['Original','LED pitch boards','LED boards + extended roof'].forEach((name,i)=>upgrade.add(new Option(name,i)));
upgradeLabel.append(upgrade);
tools.append(upgradeLabel);
function applyUpgrade(){
 ribbons.visible=upgrade.selectedIndex>=1;
 extension.visible=upgrade.selectedIndex===2;
}
try{upgrade.value=localStorage.getItem('ofStadiumUpgrade')||'0';}catch{}
if(upgrade.selectedIndex<0)upgrade.selectedIndex=0;
upgrade.onchange=()=>{
 applyUpgrade();
 try{localStorage.setItem('ofStadiumUpgrade',upgrade.value);}catch{}
};
applyUpgrade();
function applyBowl(design){
 if(![design?.stands,design?.roof,design?.lights].every(v=>/^#[0-9a-f]{6}$/i.test(v)))return;
 seat.color.set(design.stands);bowlMat.color.set(design.stands);
 canopyMat.color.set(design.roof);
 ribbonMat.color.set(design.lights);
 ribbonMat.emissive.copy(ribbonMat.color).multiplyScalar(.4);
}
window.addEventListener('of-stadium',event=>applyBowl(event.detail));
try{applyBowl(JSON.parse(localStorage.getItem('ofBowl')));}catch{}
const upperFans=new T.InstancedMesh(new T.BoxGeometry(.48,.95,.42),mat(0xffffff),megaRows*megaSeats);scene.add(upperFans);
const upperHeads=new T.InstancedMesh(new T.SphereGeometry(.22,5,4),mat(0xffffff),megaRows*megaSeats);scene.add(upperHeads);
const uf=new T.Object3D();let ui=0;for(let row=0;row<megaRows;row++)for(let j=0;j<megaSeats;j++){const a=(j+(row%2)*.5)*Math.PI*2/megaSeats;const x=(88.8+row*1.65)*Math.cos(a),z=(66.8+row*1.65)*Math.sin(a),y=2+row*1.35;uf.position.set(x,y,z);uf.rotation.y=-a;uf.updateMatrix();upperFans.setMatrixAt(ui,uf.matrix);upperFans.setColorAt(ui,new T.Color([0x174caa,0xa51c32,0xece9df,0x222b3d,0xe4b92e][Math.floor(Math.random()*5)]));uf.position.y=y+.67;uf.updateMatrix();upperHeads.setMatrixAt(ui,uf.matrix);upperHeads.setColorAt(ui++,new T.Color([0xb77d55,0xe2b48b,0x81503a][(j+row)%3]));}

const teamShelters=[mat(0x17449b),mat(0xeeeeee)];for(let i=0;i<2;i++){const x=i?17:-17;box(9,.18,2.8,teamShelters[i],x,2.5,-38);box(9,1.8,.15,teamShelters[i],x,1.5,-39.2);box(8,.35,.8,teamShelters[i],x,.65,-38);}
for(const x of [-48,0,48])for(const z of [-37,37]){box(.14,1.5,.14,dark,x,.75,z);box(.65,.4,.4,dark,x,1.65,z);box(.4,.22,.22,concrete,x,1.65,z+(z>0?-.3:.3));}
/* Batch 5: occupied dugouts, continuous perimeter advertising and camera equipment. */
const benchSkin=mat(0xc28c65),benchHair=mat(0x33251e),benchPants=mat(0x202936);
for(let side=0;side<2;side++){const center=side?17:-17;for(let j=0;j<8;j++){const x=center-3.5+j,z=-38;box(.48,.65,.32,teamShelters[side],x,1.12,z);mesh(new T.SphereGeometry(.19,8,6),benchSkin,x,1.67,z);mesh(new T.SphereGeometry(.19,8,6),benchHair,x,1.75,z-.045);for(const sign of [-1,1]){box(.19,.2,.55,benchPants,x+sign*.14,.78,z+.3);box(.17,.53,.17,benchPants,x+sign*.14,.48,z+.55);box(.18,.13,.32,dark,x+sign*.14,.19,z+.65);}}const x=center+5;box(.48,.8,.3,dark,x,1.1,-38);mesh(new T.SphereGeometry(.2,8,6),benchSkin,x,1.75,-38);for(const sign of [-1,1])box(.18,.8,.2,benchPants,x+sign*.14,.4,-38);}
const ledMaterial=new T.MeshStandardMaterial({color:0x173e81,emissive:0x173e81,emissiveIntensity:.65});for(const z of [-36.6,36.6])box(110,.65,.12,ledMaterial,0,.43,z);for(const x of [-55,55])box(.12,.65,73.2,ledMaterial,x,.43,0);
for(const x of [-55,55])for(const z of [-30,30]){for(const angle of [0,2.094,4.188]){const leg=mesh(new T.CylinderGeometry(.035,.035,1.2,6),dark,x+Math.cos(angle)*.25,.55,z+Math.sin(angle)*.25);leg.rotation.z=.25*Math.cos(angle);leg.rotation.x=.25*Math.sin(angle);}box(.5,.3,.4,dark,x,1.25,z);box(.24,.22,.22,concrete,x+(x>0?-.32:.32),1.25,z);}
const hemi=new T.HemisphereLight(0xd9e9ff,0x506344,2.1);scene.add(hemi);const sun=new T.DirectionalLight(0xffe4bf,2.5);sun.position.set(-35,55,28);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;sun.shadow.bias=-.0005;scene.add(sun);
const floodlights=[];const lampMat=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:3});for(const x of [-57,57])for(const z of [-39,39]){box(.45,18,.45,dark,x,9,z);box(5,2,.6,lampMat,x,18,z);const l=new T.SpotLight(0xe3edff,6500,140,.85,.6,1.5);l.position.set(x,18,z);l.target.position.set(x*.25,0,z*.2);scene.add(l,l.target);floodlights.push(l)}

// Original low-poly matchday scenery, instanced crowds for mobile performance.
const poleMat=mat(0xe5e9ef);
for(const x of [-52.5,52.5])for(const z of [-34,34]){mesh(new T.CylinderGeometry(.035,.035,1.55,8),poleMat,x,.775,z);const flag=mesh(new T.PlaneGeometry(.55,.35,4,2),new T.MeshStandardMaterial({color:0xffd32a,side:T.DoubleSide}),x+.275,1.35,z);flag.userData.flag=true;}
// Goalkeeper refreshments and regulation corner arcs.
for(const sign of [-1,1]){for(let j=0;j<3;j++){const bottle=mesh(new T.CylinderGeometry(.065,.075,.28,10),mat(0x42b8e8),sign*54.8,.14,4.4+j*.22);mesh(new T.CylinderGeometry(.045,.045,.06,8),white,bottle.position.x,.31,bottle.position.z);}box(.65,.045,.38,white,sign*54.8,.05,5.3);}
for(const sx of [-1,1])for(const sz of [-1,1]){const pts=[];for(let j=0;j<=24;j++){const a=j*Math.PI/48;pts.push(new T.Vector3(sx*(52.5-Math.cos(a)),.085,sz*(34-Math.sin(a))));}scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffffff})));}
const crowdColors=[0x174caa,0xa51c32,0xece9df,0x222b3d,0xe4b92e,0x31834d],crowdCount=1848;
const crowdBody=new T.InstancedMesh(new T.BoxGeometry(.42,.58,.3),mat(0xffffff),crowdCount),crowdHead=new T.InstancedMesh(new T.SphereGeometry(.15,6,4),mat(0xffffff),crowdCount);scene.add(crowdBody,crowdHead);const dummy=new T.Object3D(),col=new T.Color();let ci=0;
for(const side of [-1,1])for(let row=0;row<7;row++)for(let j=0;j<80;j++){const x=-58+j*1.46,z=side*(40+row*2.4),y=1.1+row*.95;dummy.position.set(x,y+.35,z);dummy.updateMatrix();crowdBody.setMatrixAt(ci,dummy.matrix);crowdBody.setColorAt(ci,col.set(crowdColors[Math.floor(Math.random()*crowdColors.length)]));dummy.position.y=y+.82;dummy.updateMatrix();crowdHead.setMatrixAt(ci,dummy.matrix);crowdHead.setColorAt(ci,col.set([0xe8b68a,0x9d6846,0x69432e][(j+row)%3]));ci++;}
for(const side of [-1,1])for(let row=0;row<7;row++)for(let j=0;j<52;j++){const x=side*(59+row*2.4),z=-37+j*1.45,y=1.1+row*.95;dummy.position.set(x,y+.35,z);dummy.updateMatrix();crowdBody.setMatrixAt(ci,dummy.matrix);crowdBody.setColorAt(ci,col.set(crowdColors[Math.floor(Math.random()*6)]));dummy.position.y=y+.82;dummy.updateMatrix();crowdHead.setMatrixAt(ci,dummy.matrix);crowdHead.setColorAt(ci,col.set(0xc58e68));ci++;}
// Animate a distributed subset of spectators, keeping the remaining instances static.
const animatedFans=[];for(let i=0;i<ci;i+=3){const matrix=new T.Matrix4();crowdBody.getMatrixAt(i,matrix);const base=new T.Vector3().setFromMatrixPosition(matrix);animatedFans.push({i,base,phase:i*2.399});}
let crowdTick=0,cheerUntil=0,penaltySince=0,penaltyKey='';
const crowdToggle=document.createElement('button');
crowdToggle.type='button';tools.append(crowdToggle);
let crowdOn=true;
function showCrowdState(on){
 crowdOn=on;
 crowdToggle.textContent=on?'Mute crowd':'Enable crowd';
 crowdToggle.setAttribute('aria-pressed',String(on));
}
showCrowdState(true);
crowdToggle.onclick=()=>window.dispatchEvent(new Event('of-toggle-crowd'));
window.addEventListener('of-crowd-state',e=>showCrowdState(e.detail));

const fanArms=new T.InstancedMesh(new T.BoxGeometry(.11,.43,.12),mat(0xffffff),animatedFans.length*2);scene.add(fanArms);fanArms.frustumCulled=false;
let crowdKitKey='',crowdIntensity=0;
function crowdExcitement(now){const attack=possession==='home'?ballPos.x:possession==='away'?100-ballPos.x:50;return now<cheerUntil?1:flight&&flight.kind==='shot'?.85:Math.max(.1,Math.min(.7,(attack-55)/45));}
function animateCrowd(now){if(now-crowdTick<85)return;crowdTick=now;crowdIntensity=crowdExcitement(now);const cheering=now<cheerUntil;
 const key=homeClub+'|'+awayClub;if(key!==crowdKitKey){crowdKitKey=key;const home=palette(homeClub,'home'),away=palette(awayClub,'home');for(let i=0;i<ci;i++){const colors=i<560||i>=1120&&i<1484?home:away;crowdBody.setColorAt(i,col.set(i%5===0?crowdColors[i%6]:colors[i%2]));}crowdBody.instanceColor.needsUpdate=true;}
 animatedFans.forEach((fan,k)=>{const lift=(.035+crowdIntensity*.22)*Math.max(0,Math.sin(now*(cheering?.012:.004)+fan.phase));dummy.rotation.set(0,0,0);dummy.position.copy(fan.base);dummy.position.y+=lift;dummy.updateMatrix();crowdBody.setMatrixAt(fan.i,dummy.matrix);dummy.position.y+=.47;dummy.updateMatrix();crowdHead.setMatrixAt(fan.i,dummy.matrix);
 for(let j=0;j<2;j++){const sign=j?1:-1;dummy.position.copy(fan.base);dummy.position.x+=sign*.29;dummy.position.y+=lift+.12+crowdIntensity*.3;dummy.rotation.z=sign*(.25+crowdIntensity*2.1+Math.sin(now*.008+fan.phase)*.2);dummy.updateMatrix();fanArms.setMatrixAt(k*2+j,dummy.matrix);fanArms.setColorAt(k*2+j,col.set(0xc58e68));}
 });dummy.rotation.set(0,0,0);crowdBody.instanceMatrix.needsUpdate=true;crowdHead.instanceMatrix.needsUpdate=true;fanArms.instanceMatrix.needsUpdate=true;if(fanArms.instanceColor)fanArms.instanceColor.needsUpdate=true;
}
const boardMat=mat(0x172d57),benchMat=mat(0x36658a);
// Central players' tunnel, on the technical-area side.
const tunnelWall=mat(0x555f70),tunnelDark=mat(0x10151c);
for(const x of [-2.3,2.3])box(.35,3.1,5,tunnelWall,x,1.55,-40);
box(5, .35,5,tunnelWall,0,3.2,-40);box(4.2,3,.2,tunnelDark,0,1.5,-42.5);
box(4.2,.04,8,tunnelWall,0,.025,-38.5);

for(const side of [-1,1]){for(let j=0;j<12;j++){const x=-49.5+j*9;if(side===-1&&Math.abs(x)<4.6)continue;box(8.6,.9,.2,boardMat,x,.45,side*36.3);box(8.4,.07,.22,white,x,.91,side*36.3)}for(const x of [-17,17]){box(9,.25,2,concrete,x,.13,side*38);box(8,.45,.65,benchMat,x,.5,side*38);box(8,.15,2,benchMat,x,2.15,side*38);for(const dx of [-4,4])box(.15,2,.15,concrete,x+dx,1,side*38.7)}}
for(const side of [-1,1]){box(5,3.8,.6,dark,side*63,1.9,0);box(.6,4.1,6,concrete,side*63.5,2.05,0);box(4,.12,6,concrete,side*61.5,4.1,0)}
const bannerCanvas=document.createElement('canvas');bannerCanvas.width=512;bannerCanvas.height=64;const bc=bannerCanvas.getContext('2d');bc.fillStyle='#172d57';bc.fillRect(0,0,512,64);bc.fillStyle='#fff';bc.font='bold 32px sans-serif';bc.textAlign='center';bc.fillText('O-FOOTBALL • PLAY NOW',256,43);const bannerTex=new T.CanvasTexture(bannerCanvas);bannerTex.colorSpace=T.SRGBColorSpace;const bannerMat=new T.MeshBasicMaterial({map:bannerTex,side:T.DoubleSide,depthTest:true});for(const side of [-1,1])for(let j=0;j<12;j++){const b=mesh(new T.PlaneGeometry(8.3,.8),bannerMat,-49.5+j*9,.48,side*36.3-side*.25);if(side>0)b.rotation.y=Math.PI;b.castShadow=false}
for(const side of [-1,1]){box(108,.9,.2,boardMat,0,.45,side*36.3);box(.2,.9,72.6,boardMat,side*54,.45,0);for(let j=0;j<8;j++){const b=mesh(new T.PlaneGeometry(9.075,.8),bannerMat,side*53.88,.48,-31.76+j*9.075);b.rotation.y=-side*Math.PI/2;b.castShadow=false;}}mark(0,0,.3,.3);for(const side of [-1,1])mark(side*41.5,0,.25,.25);
let ledTick=0;
function updateLED(now){if(now-ledTick<100)return;ledTick=now;const goal=now<cheerUntil,side=possession==='away'?awayClub:homeClub,colors=palette(side,'home'),messages=['O-FOOTBALL','PLAY THE BEAUTIFUL GAME','MATCHDAY LIVE',homeClub+' '+score.join(' - ')+' '+awayClub];const msg=goal?'GOOOAL!':restartMode==='corner'?'CORNER KICK':restartMode==='throw'?'THROW-IN':messages[Math.floor(now/4500)%messages.length];
 bc.fillStyle=goal?colors[0]:'#101d39';bc.fillRect(0,0,512,64);bc.fillStyle=colors[1];for(let x=-64+(now*.05)%64;x<512;x+=64)bc.fillRect(x,0,30,4);bc.fillStyle='#ffffff';bc.font='bold 29px sans-serif';bc.textAlign='center';bc.fillText(msg,256,42,490);bc.fillStyle='#ffffff18';for(let y=0;y<64;y+=4)bc.fillRect(0,y,512,1);bannerTex.needsUpdate=true;ledMaterial.emissive.set(goal?colors[0]:0x173e81);}

// Animated touchline coaches and technical areas, driven by the existing match state.
const coaches=[-1,1].map((side,i)=>{const g=new T.Group();scene.add(g);g.position.set(side*20,0,-35.5);const jacket=mat(i?0x991b1b:0x172338),pants=mat(0x202936),face=mat(0xc58e68);box(.48,.65,.31,jacket,0,1.32,0,g);mesh(new T.SphereGeometry(.15,12,8),face,0,1.82,0,g);for(const x of [-.13,.13]){box(.19,.9,.2,pants,x,.49,0,g);box(.19,.12,.3,dark,x,.07,.06,g);}const arms=[-1,1].map(k=>{const a=new T.Group();g.add(a);a.position.set(k*.29,1.56,0);box(.13,.57,.13,jacket,0,-.26,0,a);return a;});for(const z of [-35,-37])mark(side*20,z,12,.08);for(const x of [side*20-6,side*20+6])mark(x,-36,.08,2);return {g,arms,side};});
const boardCanvas=document.createElement('canvas');boardCanvas.width=256;boardCanvas.height=128;const boardTexture=new T.CanvasTexture(boardCanvas);const board=mesh(new T.PlaneGeometry(1.2,.6),new T.MeshBasicMaterial({map:boardTexture,side:T.DoubleSide}),0,2.4,-35.5);board.visible=false;
const official=new T.Group();scene.add(official);official.position.set(0,0,-35.5);box(.45,.7,.3,dark,0,1.2,0,official);mesh(new T.SphereGeometry(.15,12,8),mat(0xc58e68),0,1.8,0,official);for(const k of [-1,1]){box(.15,.85,.16,dark,k*.13,.48,0,official);box(.12,.65,.12,dark,k*.34,1.85,0,official);}
for(const x of [-17,-15,15,17]){const staff=new T.Group();scene.add(staff);staff.position.set(x,0,-38);box(.4,.55,.3,dark,0,1.05,0,staff);mesh(new T.SphereGeometry(.13,10,8),mat(0xc58e68),0,1.45,0,staff);box(.4,.2,.45,dark,0,.7,.15,staff);box(.28,.035,.2,mat(0x38bdf8),0,.9,.28,staff);}
let subUntil=0,subSide=0,subSlot=-1;window.addEventListener('of-substitution',e=>{const d=e.detail;subSide=d.side;subSlot=d.slot;subUntil=performance.now()+5000;const c=boardCanvas.getContext('2d');c.fillStyle='#09090b';c.fillRect(0,0,256,128);c.font='bold 65px monospace';c.textAlign='center';c.fillStyle='#ef4444';c.fillText(String(d.off),64,88);c.fillStyle='#22c55e';c.fillText(String(d.on),192,88);boardTexture.needsUpdate=true;});
let coachScore='',coachGoal=-1,coachUntil=0;
function updateCoaches(now,bx,bz){board.visible=now<subUntil;board.rotation.y=Math.atan2(camera.position.x,camera.position.z+35.5);const k=score.join(':');if(coachScore&&k!==coachScore){const old=coachScore.split(':').map(Number);coachGoal=score[0]>old[0]?0:score[1]>old[1]?1:-1;coachUntil=now+4500;}coachScore=k;coaches.forEach((c,i)=>{const celebrating=now<coachUntil&&coachGoal===i,upset=now<coachUntil&&coachGoal>=0&&coachGoal!==i;c.g.position.x=c.side*20+Math.sin(now*.00045+i)*4;c.g.position.y=celebrating?Math.abs(Math.sin(now*.012))*.22:0;c.g.rotation.y=Math.atan2(bx-c.g.position.x,bz-c.g.position.z);c.arms.forEach((a,j)=>{a.rotation.x=celebrating?-2.7+Math.sin(now*.012+j)*.2:upset?-2.1:-.35+Math.sin(now*.003+j)*.3;a.rotation.z=0;if(now<subUntil&&i===subSide&&j===1)a.rotation.x=-2+Math.sin(now*.012)*.5;else if(typeof cardEvent!=='undefined'&&cardEvent&&now-cardEvent.at<4000&&i===(cardEvent.i<11?0:1))a.rotation.x=-1.4+Math.sin(now*.014+j)*.5;});});}

const nets=scene.children.filter(o=>o.geometry?.type==='BoxGeometry'&&Math.abs(Math.abs(o.position.x)-54.3)<.01);const netBase=nets.map(o=>o.position.x);
const skin=mat(0xc58e68),shorts=mat(0x18263b),boots=mat(0x111111),models=[];const limb=new T.CylinderGeometry(.095,.105,.65,8),head=new T.SphereGeometry(.19,12,8),torso=new T.CapsuleGeometry(.23,.45,4,8);

// Reference-inspired procedural appearance; verified likeness assets can replace these approximations.
const appearanceProfiles={
 'lamine yamal':[0xb47b54,'curl',0x211813,1.78],
 'raphinha':[0x9b6547,'crop',0x211813,1.76],
 'pedri':[0xe0b18b,'sweep',0x38251b,1.74],
 'gavi':[0xe0b18b,'sweep',0x38251b,1.73],
 'frenkie de jong':[0xf2c4a2,'sweep',0xb68b50,1.81],
 'jules kounde':[0x805039,'curl',0x211813,1.80],
 'ronald araujo':[0xb47b54,'crop',0x211813,1.88],
 'vinicius junior':[0x865438,'curl',0x211813,1.76],
 'kylian mbappe':[0x865438,'crop',0x211813,1.78],
 'erling haaland':[0xf2c4a2,'tie',0xc7a46a,1.94],
 'harry kane':[0xe0b18b,'sweep',0x806044,1.88],
 'mohamed salah':[0xb47b54,'curl',0x211813,1.75]
};
function applyAppearance(m,name,club,i){
 const key=String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 let hash=0;for(const c of club+'|'+key)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 const women=club?.endsWith(' Women');
 const profile=women?[[0xc58e68,0xe0b18b,0x865438,0xb47b54,0x68432f][hash%5],['tie','curl','sweep','crop'][hash%4],0x211813,1.62+(hash%20)*.01]:appearanceProfiles[key]||[ [0xc58e68,0xe0b18b,0x865438,0xb47b54,0x68432f][hash%5],['crop','curl','buzz','fade'][hash%4],0x211813,1.82];
 m.playerSkin.color.setHex(profile[0]);m.hair.color.setHex(profile[2]);
 for(const [style,part] of Object.entries(m.hairParts))part.visible=style===(['crop','buzz','fade','curl','tie','sweep'].includes(profile[1])&&m.hairParts[profile[1]]?profile[1]:'crop');
 const height=profile[3]/1.82;const build=.94+(hash%13)/100;m.group.scale.set(height*build,height,height*build).divideScalar(pitchRatio);m.bootMat.color.setHex([0x151515,0xf0eee5,0x36b9ed,0xf4ce35,0xe74c49][hash%5]);
}

for(let i=0;i<22;i++){const group=new T.Group();scene.add(group);const shirt=mat(i<11?0x17449b:0xf0eeee);mesh(torso,shirt,0,1.24,0,group);const playerSkin=mat([0xc58e68,0xe0b18b,0x865438,0xb47b54,0x68432f][i%5]);const face=mesh(head,playerSkin,0,1.84,0,group);face.scale.set(.86,1.08,.91);const facial=new T.Group();group.add(facial);const eyeWhite=mat(0xece8df),iris=mat(0x30251e);for(const side of [-1,1]){const ear=mesh(new T.SphereGeometry(.047,8,6),playerSkin,side*.163,1.84,0,facial);ear.scale.set(.55,1,.7);const eye=mesh(new T.SphereGeometry(.031,8,6),eyeWhite,side*.065,1.875,.153,facial);eye.scale.set(1,.48,.45);mesh(new T.SphereGeometry(.012,8,6),iris,side*.065,1.875,.168,facial);const brow=mesh(new T.BoxGeometry(.058,.012,.012),iris,side*.065,1.91,.151,facial);brow.rotation.z=side*.08;}const nose=mesh(new T.SphereGeometry(.035,8,6),playerSkin,0,1.835,.164,facial);nose.scale.set(.7,1.25,1);const mouth=mesh(new T.BoxGeometry(.065,.009,.012),mat(0x754b43),0,1.78,.15,facial);mesh(new T.CylinderGeometry(.073,.09,.15,10),playerSkin,0,1.65,0,group);const shortsMat=shorts.clone(),socksMat=mat(0xffffff);const bootMat=boots.clone();const legs=[],arms=[];const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=64;const labelCtx=labelCanvas.getContext('2d');labelCtx.fillStyle='rgba(0,0,0,.7)';labelCtx.fillRect(0,0,256,64);labelCtx.fillStyle='white';labelCtx.font='bold 25px sans-serif';labelCtx.textAlign='center';labelCtx.fillText(['GK','RB','CB','CB','LB','CM','CM','CM','RW','ST','LW'][i%11]+' '+(i%11+1)+' · '+(95-i%11%5*3),128,40);const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(labelCanvas),depthTest:false}));label.position.set(0,2.35,0);label.scale.set(1.9,.475,1);group.add(label);const trim=mat(0xffffff);box(.46,.12,.34,trim,0,1.47,0,group);box(.42,.22,.32,shortsMat,0,.88,0,group);const hair=mat([0x201713,0x38251b,0x171717][i%3]);const hairParts={};for(const style of ['crop','curl','buzz','fade','sweep','tie']){const h=new T.Group();group.add(h);hairParts[style]=h;h.visible=style==='crop';const cap=mesh(new T.SphereGeometry(.194,12,8,0,Math.PI*2,0,Math.PI*(style==='buzz'?.40:.45)),hair,0,1.88,0,h);if(style==='crop')cap.scale.y=.86;
 if(style==='buzz'){
  cap.position.y=1.86;
  cap.scale.set(.88,1,.93);
 }
 if(style==='fade'){
  cap.scale.set(.92,.95,.96);
  const top=mesh(new T.SphereGeometry(.15,12,8),hair,0,2.023,0,h);
  top.scale.set(1,.48,1.06);
 }
 if(style==='curl')for(let j=0;j<9;j++){const a=j*2.399;mesh(new T.SphereGeometry(.075,7,5),hair,Math.cos(a)*.12,2.025,Math.sin(a)*.12,h);}if(style==='sweep'){const top=mesh(new T.SphereGeometry(.15,10,7),hair,.045,2.01,.035,h);top.scale.set(1.1,.55,.9);top.rotation.z=-.3;}if(style==='tie'){const tail=mesh(new T.CapsuleGeometry(.065,.25,3,7),hair,0,1.82,-.21,h);tail.rotation.x=.35;}}const badgeCanvas=document.createElement('canvas');badgeCanvas.width=128;badgeCanvas.height=128;const bc=badgeCanvas.getContext('2d');bc.fillStyle='white';bc.font='bold 78px sans-serif';bc.textAlign='center';bc.fillText(String(i%11+1),64,90);const numberTexture=new T.CanvasTexture(badgeCanvas);const number=mesh(new T.PlaneGeometry(.39,.48),new T.MeshBasicMaterial({map:numberTexture,transparent:true,depthWrite:false}),0,1.25,-.245,group);number.rotation.y=Math.PI;for(const side of [-1,1]){const leg=new T.Group();leg.position.set(side*.13,.86,0);group.add(leg);mesh(new T.CylinderGeometry(.105,.09,.38,10),shortsMat,0,-.19,0,leg);const knee=new T.Group();knee.position.y=-.38;leg.add(knee);mesh(new T.CylinderGeometry(.085,.065,.34,10),playerSkin,0,-.17,0,knee);mesh(new T.CylinderGeometry(.088,.069,.23,10),socksMat,0,-.225,0,knee);const shoe=mesh(new T.SphereGeometry(1,12,8),bootMat,0,-.34,.08,knee);shoe.scale.set(.095,.06,.17);box(.18,.025,.29,boots,0,-.395,.08,knee);for(const sx of [-.055,.055])for(const sz of [-.015,.12,.19])mesh(new T.CylinderGeometry(.018,.014,.025,6),boots,sx,-.415,sz,knee);leg.userData.knee=knee;legs.push(leg);const arm=new T.Group();arm.position.set(side*.29,1.45,0);group.add(arm);mesh(new T.CylinderGeometry(.075,.065,.28,10),playerSkin,0,-.14,0,arm);mesh(new T.CylinderGeometry(.112,.095,.16,10),shirt,0,-.045,0,arm);const elbow=new T.Group();elbow.position.y=-.28;arm.add(elbow);mesh(new T.CylinderGeometry(.065,.055,.25,10),playerSkin,0,-.125,0,elbow);mesh(new T.SphereGeometry(.055,8,6),playerSkin,0,-.26,0,elbow).scale.set(.8,1.25,.65);arm.userData.elbow=elbow;arms.push(arm)}const frontCanvas=document.createElement('canvas');frontCanvas.width=256;frontCanvas.height=256;const frontTex=new T.CanvasTexture(frontCanvas);const front=mesh(new T.PlaneGeometry(.43,.54),new T.MeshBasicMaterial({map:frontTex,transparent:true,depthWrite:false}),0,1.24,.19,group);models.push({group,bootMat,playerSkin,hair,hairParts,shirt,trim,shortsMat,socksMat,label,legs,arms,x:0,z:0,labelCanvas,numberTexture,badgeCanvas,frontCanvas,frontTex})}
// Seated substitutes in separate team-colored dugouts.
for(let side=0;side<2;side++){const center=side?17:-17;for(let j=0;j<8;j++){const x=center-3.5+j,z=-38;box(.42,.55,.32,teamShelters[side],x,1.12,z);mesh(head,skin,x,1.62,z);for(const dx of [-.12,.12]){box(.16,.16,.48,shorts,x+dx,.83,z+.22);box(.14,.46,.15,skin,x+dx,.55,z+.43);box(.17,.12,.27,boots,x+dx,.29,z+.5);}}}
const stadiumTV=document.createElement('canvas');stadiumTV.width=1024;stadiumTV.height=512;const tv=stadiumTV.getContext('2d'),tvTex=new T.CanvasTexture(stadiumTV);tvTex.colorSpace=T.SRGBColorSpace;const tvMat=new T.MeshBasicMaterial({map:tvTex,side:T.DoubleSide});for(const x of [-12,12])box(.45,8,.45,dark,x,4,-64);box(25,12,.65,dark,0,12,-64);mesh(new T.PlaneGeometry(24,11),tvMat,0,12,-63.6);
let lastTV=0;function updateStadiumTV(now){if(now-lastTV<80)return;lastTV=now;const phase=Math.floor(now/4500)%3,shift=(now*.12)%1024;tv.fillStyle='#101b36';tv.fillRect(0,0,1024,512);for(let i=-1;i<6;i++){tv.fillStyle=i%2?'#193b70':'#244b91';tv.beginPath();tv.moveTo(i*240+shift,0);tv.lineTo(i*240+shift+90,0);tv.lineTo(i*240+shift-160,512);tv.lineTo(i*240+shift-250,512);tv.fill();}tv.fillStyle='white';tv.textAlign='center';tv.font='bold 82px sans-serif';tv.fillText(phase===0?'O-FOOTBALL':phase===1?'NEXT ERA':homeClub+' '+score.join(' : ')+' '+awayClub,512,235,960);tv.font='bold 38px sans-serif';tv.fillText(phase===2?'LIVE MATCH':'THE GAME IS YOURS',512,330);tvTex.needsUpdate=true;}
const waterBottles=[];for(const sign of [-1,1]){for(let j=0;j<3;j++){const g=new T.Group();scene.add(g);g.position.set(sign*54.8,0,4.4+j*.22);mesh(new T.CylinderGeometry(.065,.075,.28,10),mat(0x42b8e8),0,.14,0,g);mesh(new T.CylinderGeometry(.045,.045,.06,8),white,0,.31,0,g);waterBottles.push({g,fallen:false});}box(.65,.045,.38,white,sign*54.8,.05,5.3);}
const boy=new T.Group();scene.add(boy);box(.45,.7,.3,seat,0,1,0,boy);mesh(head,skin,0,1.55,0,boy);const boyLegs=[],boyArms=[];for(const x of [-.13,.13]){const leg=new T.Group();leg.position.set(x,.68,0);boy.add(leg);box(.17,.65,.17,shorts,0,-.32,0,leg);boyLegs.push(leg);const arm=new T.Group();arm.position.set(x*2.25,1.25,0);boy.add(arm);box(.12,.48,.12,skin,0,-.23,0,arm);boyArms.push(arm);}const spare=mesh(new T.SphereGeometry(.18,10,8),white,.35,1,0,boy);boy.visible=false;
const weather=document.getElementById('ofWeather');const drops=new Float32Array(900*3);for(let i=0;i<900;i++){drops[i*3]=(Math.random()-.5)*125;drops[i*3+1]=Math.random()*25;drops[i*3+2]=(Math.random()-.5)*88}const wg=new T.BufferGeometry();wg.setAttribute('position',new T.BufferAttribute(drops,3));const particles=new T.Points(wg,new T.PointsMaterial({color:0xffffff,size:.12,transparent:true,opacity:.65}));scene.add(particles);
const pitchColours={green:[0x1b6032,0x26723c],dark:[0x134a31,0x185838],light:[0x559e4b,0x65ab53]};
function colourPitch(){
 const colours=pitchColours[document.getElementById('ofPitch').value]||pitchColours.green;
 grass.forEach((m,i)=>m.color.setHex(colours[i]));
}
document.getElementById('ofPitch').addEventListener('change',colourPitch);
colourPitch();
let prevScore='',netAt=0,netSide=0,prevBallX=0,prevBallZ=0,prevRestart=null,boyAt=0,entered=0,prevFrame=0;
const ballArt=document.createElement('canvas');ballArt.width=512;ballArt.height=256;const ballCtx=ballArt.getContext('2d');ballCtx.fillStyle='#fafafa';ballCtx.fillRect(0,0,512,256);for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=i*64+(j%2)*32,y=j*64+20;ballCtx.strokeStyle='#aab1bc';ballCtx.lineWidth=2;ballCtx.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;ballCtx.lineTo(x+32*Math.cos(a),y+32*Math.sin(a))}ballCtx.closePath();ballCtx.stroke();ballCtx.fillStyle=(i+j)%3===0?'#152a59':'#e34d35';ballCtx.beginPath();ballCtx.moveTo(x-18,y-12);ballCtx.lineTo(x+18,y-5);ballCtx.lineTo(x+7,y+13);ballCtx.closePath();ballCtx.fill()}ballCtx.fillStyle='#101010';for(const x of [80,336]){ballCtx.beginPath();ballCtx.moveTo(x,105);ballCtx.quadraticCurveTo(x-20,140,x+15,132);ballCtx.lineTo(x+80,96);ballCtx.quadraticCurveTo(x+10,124,x,105);ballCtx.fill();}const ballTexture=new T.CanvasTexture(ballArt);ballTexture.colorSpace=T.SRGBColorSpace;const ballMesh=mesh(new T.SphereGeometry(.22,24,16),new T.MeshStandardMaterial({map:ballTexture,roughness:.55}),0,.22,0);const supplyBalls=[14,38,62,86].map(x=>mesh(new T.SphereGeometry(.22,16,12),ballMesh.material,(x-50)*1.05,.22,35.5));const selection=mesh(new T.RingGeometry(.48,.57,24),new T.MeshBasicMaterial({color:0xffff00,side:T.DoubleSide}),0,.08,0);selection.rotation.x=-Math.PI/2;
let zoomFactor=16;const zoomLabel=document.createElement('label');zoomLabel.textContent='Camera zoom ';const zoomInput=document.createElement('input');zoomInput.type='range';zoomInput.min='1';zoomInput.max='50';zoomInput.step='.25';zoomInput.value='16';zoomInput.oninput=()=>zoomFactor=+zoomInput.value;zoomLabel.append(zoomInput);tools.append(zoomLabel);let enabled=true,follow=true,cx=0,cz=0,lastClubs='',w=0,h=0;const toggle=document.createElement('button');toggle.textContent='Switch 3D / classic';tools.append(toggle);toggle.onclick=()=>{enabled=!enabled;renderer.domElement.hidden=!enabled;world.style.visibility=enabled?'hidden':''};document.addEventListener('fullscreenchange',()=>{w=0;h=0;});const view=document.createElement('button');view.textContent='3D camera: tracking / wide';tools.append(view);view.onclick=()=>follow=!follow;const lighting=document.createElement('button');lighting.textContent='Day / floodlights';tools.append(lighting);let night=false;lighting.onclick=()=>{night=!night;scene.background.set(night?0x000000:0x8199b6);scene.fog.color.copy(scene.background);scene.fog.near=night?180:100;scene.fog.far=night?420:220;sun.color.set(night?0xeaf3ff:0xffe4bf);sun.intensity=night?3.1:1.95;hemi.intensity=night?2.35:1.65;floodlights.forEach(l=>l.intensity=night?16000:6500);lampMat.emissiveIntensity=night?7:3;renderer.toneMappingExposure=night?1.08:.91};
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();enabled=false;renderer.domElement.hidden=true;world.style.visibility='';note.textContent='3D context lost; classic view restored.'});world.style.visibility='hidden';note.textContent='3D preview • customizable procedural players • classic fallback available';
// Screen-space labels stay readable regardless of camera distance.
const nameLayer=document.createElement('div');nameLayer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20';field.append(nameLayer);const nameTags=Array.from({length:22},()=>{const el=document.createElement('div');el.style.cssText='position:absolute;transform:translate(-50%,-100%);font:700 13px/1.1 Arial,sans-serif;color:white;background:#071321dc;padding:2px 4px;border-radius:3px;white-space:nowrap;text-shadow:0 2px 3px black';nameLayer.append(el);return el;});const namePoint=new T.Vector3();
document.getElementById('ofStadium').addEventListener('change',event=>{
 const style=event.target.value;
 if((style==='night')!==night)lighting.click();
 if(style==='training'){
  scene.background.set(0xbce6e1);sun.intensity=2.9;hemi.intensity=2.8;
  floodlights.forEach(l=>l.intensity=0);
 }else if(!night){
  scene.background.set(0x8199b6);sun.intensity=1.95;hemi.intensity=1.65;
  floodlights.forEach(l=>l.intensity=6500);
 }
});
function drawNames(){nameLayer.style.display=enabled&&match.classList.contains('active')?'block':'none';if(nameLayer.style.display==='none')return;camera.updateMatrixWorld();const carrier=possession==='home'?activePlayer:possession==='away'?awayCarrier:-1;models.forEach((m,i)=>{const el=nameTags[i],p=players[i];if(!p||p.dismissed){el.style.display='none';return;}namePoint.set(m.group.position.x,2.25/pitchRatio+m.group.position.y,m.group.position.z).multiplyScalar(pitchRatio).project(camera);const visible=namePoint.z>=-1&&namePoint.z<=1&&Math.abs(namePoint.x)<1.05&&Math.abs(namePoint.y)<1.05;el.style.display=visible?'block':'none';if(!visible)return;const e=typeof bigIdentity==='function'?bigIdentity(i):{name:p.name||'Player '+(i%11+1),number:i%11+1};el.textContent='#'+e.number+' '+e.name;el.style.left=((namePoint.x+1)*50)+'%';el.style.top=((1-namePoint.y)*50)+'%';el.style.fontSize=restartMode==='keeper'&&keeperDeadBall?'8px':i===carrier?'12px':'9px';el.style.zIndex=i===carrier?'2':'1';el.style.background=i===carrier?'#153c73':'#071321dc';});}
// Day 8: independent, animated on-field referee.
const matchRef=new T.Group();scene.add(matchRef);
const refShirt=mat(0xf4d32b),refBlack=mat(0x171923);
box(.48,.66,.30,refShirt,0,1.19,0,matchRef);
mesh(head,skin,0,1.74,0,matchRef);
box(.43,.26,.29,refBlack,0,.77,0,matchRef);
const refLimbs=[];
for(const side of [-1,1]){
 const leg=new T.Group();leg.position.set(side*.13,.72,0);matchRef.add(leg);
 box(.15,.36,.16,skin,0,-.18,0,leg);box(.15,.30,.16,refBlack,0,-.49,0,leg);box(.17,.12,.25,refBlack,0,-.66,.045,leg);
 const arm=new T.Group();arm.position.set(side*.31,1.43,0);matchRef.add(arm);
 box(.15,.22,.17,refShirt,0,-.11,0,arm);box(.12,.34,.13,skin,0,-.36,0,arm);
 refLimbs.push({leg,arm,side});
}
let refLast=0,refStride=0;
function updateMatchRef(now,bx,bz,cardActive){
 const dt=refLast?Math.min(.05,Math.max(0,(now-refLast)/1000)):0; if(!refLast||now-refLast>1000)matchRef.position.set(0,0,8);refLast=now;
 matchRef.visible=!cardActive;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let tx=clamp(bx-7,-44,44),tz=clamp(bz+(bz>0?-7:7),-27,27);
 for(const m of models){if(!m.group.visible)continue;const p=m.group.position,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<2.2){tx+=(d>.01?dx/d:0)*(2.2-d);tz+=(d>.01?dz/d:1)*(2.2-d);}}
 tx=clamp(tx,-44,44);tz=clamp(tz,-27,27);
 const dx=tx-matchRef.position.x,dz=tz-matchRef.position.z,d=Math.hypot(dx,dz),step=Math.min(d,5.5*dt);
 if(d>.35){matchRef.position.x+=dx/d*step;matchRef.position.z+=dz/d*step;const a=Math.atan2(dx,dz);matchRef.rotation.y+=Math.atan2(Math.sin(a-matchRef.rotation.y),Math.cos(a-matchRef.rotation.y))*Math.min(1,dt*9);refStride+=step*3;}
 for(const l of refLimbs){const swing=d>.35?Math.sin(refStride)*.65*l.side:0;l.leg.rotation.x=swing;l.arm.rotation.x=-swing*.7;}
}
const cardRef=new T.Group();scene.add(cardRef);box(.48,.7,.3,mat(0x101010),0,1.15,0,cardRef);mesh(head,skin,0,1.72,0,cardRef);for(const x of [-.15,.15])box(.18,.75,.18,shorts,x,.4,0,cardRef);box(.13,.65,.13,skin,.32,1.65,0,cardRef);const refCard=box(.24,.34,.045,mat(0xffdd00),.32,2.08,0,cardRef);cardRef.visible=false;
const replayFrames=[];let b4Reaction=null,b4Shot=null;let replayClip=null,replayStart=0,replayWasShot=false,replaySample=0,replayPause=false,replayOutcome='',replayShotScore='',replayShotSaves=0,replayPending=false,replayLast=null,replayMatchKey='';const replayBanner=document.createElement('div');replayBanner.style.cssText='position:absolute;top:12px;left:12px;z-index:30;background:#101d32;color:white;padding:8px;border-radius:6px;display:none';replayBanner.textContent='INSTANT REPLAY · Slow motion ';const skipReplay=document.createElement('button');skipReplay.textContent='Skip';const replayAngle=document.createElement('select');for(const name of ['Behind ball','Broadcast','Goalkeeper'])replayAngle.add(new Option(name));const replaySpeed=document.createElement('select');for(const [name,v] of [['Slow motion','66.67'],['Normal','33.33']])replaySpeed.add(new Option(name,v));replayBanner.append(replayAngle,replaySpeed,skipReplay);field.append(replayBanner);function endReplay(){if(!replayClip)return;replayClip=null;replayBanner.style.display='none';if(match.classList.contains('active')&&seconds<matchDuration&&!kickoffSide&&!goalCelebration)paused=replayPause;}skipReplay.onclick=endReplay;
let lowEffects=false;
const quality=document.getElementById('ofQuality');
// Measure active play only. Step down once per fixture to avoid repeated buffer resizes.
let lastFrame=0,frameCount=0,slowFrames=0;
function setGraphics(low){
 lowEffects=low;
 renderer.shadowMap.enabled=!low;
 const cap=low?1:quality.value==='auto'?1.25:1.5;
 renderer.setPixelRatio(Math.min(devicePixelRatio,cap));
 match.dataset.quality=low?'low':'normal';
}
function resetSample(){lastFrame=frameCount=slowFrames=0}
function changeQuality(){
 resetSample();
 setGraphics(quality.value==='low');
}
function samplePlay(now){
 if(quality.value!=='auto'||lowEffects)return;
 if(paused||kickoffSide||document.hidden||seconds>=matchDuration){resetSample();return}
 const dt=now-lastFrame;
 if(lastFrame&&dt>0&&dt<1000){
  frameCount++;
  if(dt>40)slowFrames++;
  if(frameCount>=90){
   if(slowFrames>=30)setGraphics(true);
   resetSample();
  }
 }
 lastFrame=now;
}
quality.addEventListener('change',changeQuality);
window.addEventListener('of-reset',()=>{if(quality.value==='auto')changeQuality()});
document.addEventListener('visibilitychange',resetSample);
changeQuality();
// A small group of supporters runs on after a home win.
const fans=Array.from({length:16},(_,i)=>{
 const g=new T.Group();scene.add(g);g.visible=false;
 box(.46,.68,.3,teamShelters[i%2],0,1.05,0,g);mesh(head,skin,0,1.62,0,g);
 const legs=[-.12,.12].map(x=>box(.15,.72,.16,dark,x,.36,0,g));
 return {g,legs};
});
let fanStart;
window.addEventListener('of-victory',()=>{fanStart=performance.now()});
window.addEventListener('of-reset',()=>{fanStart=null});
function victory(now){
 const active=seconds>=matchDuration&&!training&&score[0]>score[1]&&!lowEffects&&!document.body.classList.contains('of-reduced');
 if(!active)fanStart=null;
 else fanStart??=now;
 const t=(now-fanStart)/1000;
 fans.forEach(({g,legs},i)=>{
  g.visible=active&&t<8;
  if(!g.visible)return;
  const sign=i%2?1:-1;
  g.position.set((i-7.5)*3.7,.08*Math.abs(Math.sin(t*10+i)),sign*(36-Math.min(23,Math.max(0,t-i*.06)*5)));
  g.rotation.y=sign>0?Math.PI:0;
  legs[0].rotation.x=Math.sin(t*11+i)*.6;legs[1].rotation.x=-legs[0].rotation.x;
 });
 if(active&&t<8){camera.position.set(0,32,49);camera.lookAt(0,0,0)}
}
function frame(now){requestAnimationFrame(frame);if(!match.classList.contains('active')){if(replayClip)endReplay();replayFrames.length=0;replayPending=false;replayWasShot=false;replayLast=null;return;}if(replayClip){if(kickoffSide||!match.classList.contains('active')||now-replayStart>Math.min(5000,replayClip.length*Number(replaySpeed.value))){endReplay();}else{const progress=Math.min(replayClip.length-1,(now-replayStart)/Math.max(1,Number(replaySpeed.value)||85)),index=Math.floor(progress),blend=progress-index,a=replayClip[index],b=replayClip[Math.min(index+1,replayClip.length-1)];const mix=(x,y)=>x+(y-x)*blend;const angle=(x,y)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*blend;const snap=a&&b?{p:a.p.map((p,i)=>p.map((v,j)=>j>=3&&j<=5?angle(v,b.p[i][j]):mix(v,b.p[i][j]))),b:a.b.map((v,i)=>mix(v,b.b[i]))}:null;if(!snap||snap.p.length!==models.length){endReplay();return;}models.forEach((m,i)=>{const p=snap.p[i];m.group.position.set(p[0],p[1],p[2]);m.group.rotation.set(p[3],p[4],p[5]);m.legs[0].rotation.x=p[6];m.legs[1].rotation.x=p[7];m.arms[0].rotation.x=p[8];m.arms[1].rotation.x=p[9];});ballMesh.position.set(...snap.b);if(replayAngle.selectedIndex===1)camera.position.set(snap.b[0],17,snap.b[2]+25);else if(replayAngle.selectedIndex===2)camera.position.set(replayLast?.side==='away'?-57:57,3,0);else camera.position.set(snap.b[0]-(replayLast?.side==='away'?-8:8),4,snap.b[2]+10);camera.lookAt(snap.b[0],1,snap.b[2]);camera.position.multiplyScalar(pitchRatio);renderer.render(scene,camera);drawNames();return;}}nameLayer.style.display=enabled&&match.classList.contains('active')?'block':'none';if(!enabled||!match.classList.contains('active')||players.length!==22)return;samplePlay(now);const W=field.clientWidth,H=field.clientHeight;if(!W||!H)return;if(W!==w||H!==h){w=W;h=H;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}const key=homeClub+awayClub+kits.home+kits.away+window.ofDesignVersion;if(key!==lastClubs){lastClubs=key;teamShelters[0].color.set(palette(homeClub,kits.home)[0]);teamShelters[1].color.set(palette(awayClub,kits.away)[0]);models.forEach((m,i)=>{const colors=palette(i<11?homeClub:awayClub,kits[i<11?'home':'away']);m.shirt.color.set(colors[0]);m.trim.color.set(colors[1]);})}players.forEach((p,i)=>{const m=models[i];m.group.visible=!p.dismissed;m.label.visible=false;if(p.dismissed){const exit=p.dismissalExit;if(exit){const t=Math.max(0,(now-exit.at)/1000),x=(exit.x-50)*1.05,z=(exit.y-50)*.68,edge=-35.4,route=[[x,z],[x,edge],[0,edge],[0,-42]],lengths=route.slice(1).map((q,j)=>Math.hypot(q[0]-route[j][0],q[1]-route[j][1])),total=lengths.reduce((a,b)=>a+b,0);let remaining=Math.max(0,t-2.6)*5;m.group.visible=remaining<total;for(let j=0;j<lengths.length;j++){const len=lengths[j];if(remaining>len&&j<lengths.length-1){remaining-=len;continue;}const a=route[j],b=route[j+1],u=Math.min(1,remaining/Math.max(.001,len));m.group.position.set(a[0]+(b[0]-a[0])*u,0,a[1]+(b[1]-a[1])*u);m.group.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);break;}for(let j=0;j<2;j++){m.legs[j].rotation.x=Math.sin(t*10+j*Math.PI)*.55;m.arms[j].rotation.x=-m.legs[j].rotation.x*.6;}}return;}const club=i<11?homeClub:awayClub,kit=kits[i<11?'home':'away'];const entry=typeof nationalXI!=='undefined'?nationalXI[i<11?'home':'away']?.[i%11]:null;const ident=club+'|'+window.ofDesignVersion+'|'+kit+'|'+(entry?.name||p.name||'')+'|'+(entry?.number||p.number||'');if(m.ident!==ident){m.ident=ident;applyAppearance(m,entry?.name||p.name,club,i);const c=m.labelCanvas.getContext('2d');c.clearRect(0,0,256,64);c.fillStyle='rgba(0,0,0,.75)';c.fillRect(0,0,256,64);c.fillStyle='white';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText(entry?entry.name:['GK','RB','CB','CB','LB','CM','CM','CM','RW','ST','LW'][i%11],128,40,244);m.label.material.map.needsUpdate=true;const n=m.badgeCanvas.getContext('2d');n.clearRect(0,0,128,128);const shirtColor=new T.Color(palette(club,kit)[0]);n.fillStyle=shirtColor.r*.2126+shirtColor.g*.7152+shirtColor.b*.0722>.48?'#171717':club==='Barcelona'?'#f4d34d':'#ffffff';n.textAlign='center';n.font='bold 17px sans-serif';n.fillText(String(entry?.name||p.name||'PLAYER').toUpperCase(),64,24,120);n.font='bold 78px sans-serif';n.fillText(String(entry?.number||p.number||i%11+1),64,105,110);m.numberTexture.needsUpdate=true;const f=m.frontCanvas.getContext('2d'),colors=palette(club,kit),design=kit==='home'&&window.ofDesigns?.get(club),
 d=design?{home:[design.primary,design.trim,design.ink],crest:design.crest,stripe:design.stripes}:clubKitDetails[club],keeper=i%11===0,art=keeper?(d?.keeper||['#16866c','#123e36','#ffffff']):d?.[kit==='away'?'away':'home']||[...colors,'#ffffff'];m.shirt.color.set(art[0]);m.trim.color.set(art[1]);m.shortsMat.color.set(keeper?art[0]:art[1]);m.socksMat.color.set(art[0]);f.fillStyle=art[0];f.fillRect(0,0,256,256);if(!keeper&&d?.stripe&&kit==='home'){f.fillStyle=art[1];for(let x=0;x<256;x+=80)f.fillRect(x,0,40,256);}f.fillStyle=art[1];f.fillRect(0,0,256,12);f.fillStyle=art[2];f.textAlign='center';f.font='bold 18px sans-serif';f.fillText(d?.brand||'',64,52,110);f.strokeStyle=art[2];f.lineWidth=3;f.beginPath();f.moveTo(165,27);f.lineTo(215,27);f.lineTo(211,57);f.lineTo(190,70);f.lineTo(169,57);f.closePath();f.stroke();f.font='bold 16px sans-serif';f.fillText(d?.crest||'',190,48,44);f.font='bold 27px sans-serif';f.fillText(d?.sponsor||'',128,140,230);m.frontTex.needsUpdate=true;}const x=(p.x-50)*1.05,z=(p.y-50)*.68,dx=x-m.x,dz=z-m.z,moving=Math.hypot(dx,dz)>.006;if(moving){const angle=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(angle-m.group.rotation.y),Math.cos(angle-m.group.rotation.y));m.group.rotation.y+=delta*.22;}const smooth=1-Math.exp(-18*Math.max(.001,Math.min(.05,(now-prevFrame)/1000||.016)));m.group.position.x+=(x-m.group.position.x)*smooth;m.group.position.z+=(z-m.group.position.z)*smooth;const dt=Math.max(.008,Math.min(.05,(now-prevFrame)/1000||.016)),speed=Math.min(12,Math.hypot(dx,dz)/dt);
m.animSpeed=(m.animSpeed||0)+(speed-(m.animSpeed||0))*(1-Math.exp(-12*dt));
const gait=m.animSpeed,weight=Math.min(1,gait/2),strideLength=.65+gait*.075;
m.stride=(m.stride||0)+(paused?0:Math.hypot(dx,dz)*Math.PI*2/strideLength);
const idle=now*.003+i*.7;
for(let j=0;j<2;j++){const phase=m.stride+j*Math.PI,hip=Math.sin(phase)*Math.min(.95,.2+gait*.075),knee=Math.max(0,Math.sin(phase-.8))*Math.min(1.45,.35+gait*.1);
 m.legs[j].rotation.x=hip*weight+(j===0?.08:-.08)*(1-weight);
 m.legs[j].userData.knee.rotation.x=knee*weight+.12*(1-weight);
 m.arms[j].rotation.x=-hip*.75*weight+(-.16+Math.sin(idle+j)*.04)*(1-weight);
 m.arms[j].userData.elbow.rotation.x=-(.18+weight*.75);
 m.arms[j].rotation.z=(j===0?1:-1)*(.12+(i%11===0?.12:0));
}
m.group.rotation.x=Math.min(.18,gait*.014)*weight;
m.group.position.y=Math.abs(Math.sin(m.stride))*Math.min(.09,gait*.008)*weight;
const throwing=(restartMode==='throw'&&i===(possession==='home'?activePlayer:awayCarrier))||(flight&&flight.throwDelivery&&flight.from===i&&flight.elapsed<.45);if(throwing){const ready=typeof restartSupply==='undefined'||now>=restartSupply.readyAt;const phase=flight?.throwDelivery?Math.min(1,flight.elapsed/.45):0;m.arms[0].rotation.x=m.arms[1].rotation.x=ready?-2.8+phase*2.4:-.85;m.group.rotation.x=ready?-.12*Math.sin(Math.PI*phase):0;m.arms[0].userData.elbow.rotation.x=m.arms[1].userData.elbow.rotation.x=-.45*(1-phase);m.group.rotation.y=p.y<50?0:Math.PI;}if((i===0||i===11)&&!(restartMode==='keeper'&&possession===(i===0?'home':'away'))){const angle=Math.atan2((ballPos.x-50)*1.05-m.group.position.x,(ballPos.y-50)*.68-m.group.position.z);m.group.rotation.y+=Math.atan2(Math.sin(angle-m.group.rotation.y),Math.cos(angle-m.group.rotation.y))*.24;}const cornerSetup=restartMode==='corner'&&typeof b5Corner!=='undefined'&&b5Corner?.i===i;
if(cornerSetup){m.group.rotation.y=Math.atan2((b5Corner.x-p.x)*1.05,(b5Corner.y-p.y)*.68);if(!cornerRunup){m.arms[0].rotation.x=-2.4;m.arms[0].userData.elbow.rotation.x=-.3;}}
const cornerKick=flight&&flight.cornerDelivery&&flight.from===i&&flight.elapsed<.48;if(cornerKick){const phase=flight.elapsed/.48;m.group.rotation.y=Math.atan2(flight.tx-flight.x,(flight.ty-flight.y)*.65);m.legs[1].rotation.x=-1.3*Math.sin(Math.PI*phase);m.legs[1].userData.knee.rotation.x=.5*(1-phase);}const shot=flight&&flight.kind!=="pass"&&flight.awardShooter===i;
if(shot)b4Shot={i,side:flight.side,at:now,target:flight.targetY};
const kicking=flight&&!flight.throwDelivery&&(shot||flight.kind==="pass"&&flight.from===i);
if(kicking&&m.kickFlight!==flight){m.kickFlight=flight;m.kickAt=now;m.kickAngle=Math.atan2((shot?(flight.side==="home"?100:0):flight.tx)-flight.x,((shot?flight.targetY:flight.ty)-flight.y)*.68/1.05);m.kickStrength=shot?1:flight.cornerDelivery?1.15:.7;}
if(m.kickAt!=null&&now-m.kickAt<480&&!throwing){
 const phase=Math.max(0,Math.min(1,(now-m.kickAt)/480)),swing=phase<.18?-.7*Math.sin(phase/.18*Math.PI/2):phase<.48?- .7+2.05*Math.sin((phase-.18)/.3*Math.PI/2):1.35*(1-(phase-.48)/.52);
 m.group.rotation.y=m.kickAngle;m.group.rotation.x=-.09*Math.sin(Math.PI*phase);
 m.legs[1].rotation.x=-swing*m.kickStrength;m.legs[1].userData.knee.rotation.x=Math.max(.08,.9*(1-phase));
 m.legs[0].rotation.x=.12;m.legs[0].userData.knee.rotation.x=.2;
 m.arms[0].rotation.x=-.45*swing;m.arms[1].rotation.x=.45*swing;
 m.arms[0].rotation.z=.35;m.arms[1].rotation.z=-.35;
}
if(restartMode==="keeper"&&p.missAt!=null){
 const age=now-p.missAt;
 if(age>=0&&age<1500){
  const q=Math.min(1,age/410,(1500-age)/320);
  const drop=q*q*(3-2*q);
  m.group.position.y-=.45*m.group.scale.y*drop;
  m.group.rotation.x+=drop*(.23+.045*Math.sin(age*.022));
  for(let j=0;j<2;j++){
   const arm=m.arms[j],leg=m.legs[j];
   arm.rotation.x+=(-1.24-arm.rotation.x)*drop;
   arm.rotation.z+=((j?1:-1)*.36-arm.rotation.z)*drop;
   arm.userData.elbow.rotation.x+=(-1.94-arm.userData.elbow.rotation.x)*drop;
   leg.rotation.x*=1-drop;
   leg.userData.knee.rotation.x+=(1.59-leg.userData.knee.rotation.x)*drop;
  }
 }
}
const diving=(i===0||i===11)&&flight?.kind==="shot"&&flight.keeperDive&&flight.side===(i===0?"away":"home");
const dive=diving?Math.sin(Math.min(1,(flight.elapsed-(flight.diveStart||0))/.23)*Math.PI/2):0;
m.group.rotation.z=0;
if(diving){
 m.group.rotation.order='YXZ';m.group.rotation.y=i===0?Math.PI/2:-Math.PI/2;
 m.group.rotation.z=(i===0?1:-1)*(flight.diveSide||1)*dive*1.36;
 m.group.position.y+=dive*.38;
 m.arms[0].rotation.x=m.arms[1].rotation.x=-2.45*dive;
}
for(const leg of m.legs)leg.rotation.z=0;
if(p.skill&&!flight&&i===activePlayer){
 const {start,duration,side,roll,cut:sharp,yaw}=p.skill;
 const t=Math.min(1,Math.max(0,(now-start)/duration));
 const sweep=Math.min(1,t/.64),lift=Math.sin(Math.PI*sweep);
 const cut=Math.sin(Math.PI*Math.max(0,(t-.45)/.55));
 const foot=side>0?0:1,step=m.legs[foot],plant=m.legs[1-foot];
 m.group.rotation.y=yaw+side*((sharp?.74:.52)*lift-(sharp?.91:.46)*cut);
 m.group.rotation.z=side*(.34*lift-.26*cut);
 m.group.position.y-=.136*lift;
 plant.rotation.x=-.13*lift+.45*cut;
 plant.userData.knee.rotation.x=.14+.38*lift;
 step.rotation.x=-(sharp?.89:roll?.98:1.24)*lift+.52*cut;
 step.rotation.z=side*(sharp?.77*Math.sin(2*Math.PI*sweep):roll?.56*Math.sin(2*Math.PI*sweep):-.72*Math.sin(2*Math.PI*sweep));
 step.userData.knee.rotation.x=.13+(roll?.25:.59)*lift;
 m.arms[foot].rotation.z+=side*.81*lift;
 m.arms[1-foot].rotation.x=-.73*cut;
}
if(p.challengeAt&&now-p.challengeAt<330)m.group.rotation.z=.42*Math.sin(Math.PI*(now-p.challengeAt)/330);
if(b4Reaction&&now-b4Reaction.at<1100){const t=(now-b4Reaction.at)/1100,e=Math.sin(Math.PI*t);if(i===b4Reaction.i&&!(restartMode==="keeper"&&now-p.missAt<1500)){m.arms[0].rotation.x=m.arms[1].rotation.x=b4Reaction.outcome==='GOAL'?-2.6*e:-1.9*e;m.group.position.y+=b4Reaction.outcome==='GOAL'?.3*Math.abs(Math.sin(t*3*Math.PI)):0;}if(i===(b4Reaction.side==='home'?11:0)&&b4Reaction.outcome==='SAVE'){m.group.rotation.z=Math.sign(b4Reaction.target-50||1)*1.1*(1-t);m.group.position.y+=.3*e;m.arms[0].rotation.x=m.arms[1].rotation.x=-1.5*(1-t);}}const cel=typeof goalCelebration!=='undefined'?goalCelebration:null;
if(cel&&now-cel.at<3800&&cel.i>=0&&cel.i<22){
 const elapsed=(now-cel.at)/1000;
 const envelope=Math.min(1,elapsed/.35,(3.8-elapsed)/.45);
 const scorer=players[cel.i],same=p.team===cel.side;
 if(i===cel.i&&!cel.own){
  m.group.rotation.z=0;
  m.arms[0].rotation.x=m.arms[1].rotation.x=-(cel.style===1?2.7:1.4)*envelope;
  m.arms[0].rotation.z+=.75*envelope;
  m.arms[1].rotation.z-=.75*envelope;
  const move=cel.side==='home'?window.ofGoalMove:null;
  if(move==='Dance'){
   m.group.rotation.z=Math.sin(elapsed*8)*.26*envelope;
   m.legs[0].rotation.x=Math.sin(elapsed*8)*.65*envelope;
   m.legs[1].rotation.x=-m.legs[0].rotation.x;
  }else if(move==='Arms wide'){
   m.arms.forEach((arm,j)=>{arm.rotation.x=0;arm.rotation.z=(j?-1:1)*1.55*envelope});
  }else if(move==='Team wave'){
   m.arms[0].rotation.x=-2.9*envelope;
   m.arms[0].rotation.z=.6*Math.sin(elapsed*9)*envelope;
  }else m.group.position.y+=.4*Math.max(0,Math.sin(elapsed*6))*envelope;
 }else if(same&&!cel.own&&Math.hypot(p.x-scorer.x,p.y-scorer.y)<23){
  m.arms[0].rotation.x=m.arms[1].rotation.x=-1.4*envelope;
  if(cel.side==='home'&&window.ofGoalMove==='Team wave')m.arms[0].rotation.z=Math.sin(elapsed*9+i)*envelope;
 }else if(!same||cel.own&&i===cel.i){
  m.arms[0].rotation.x=m.arms[1].rotation.x=-1.2*envelope;
  m.group.rotation.x=.12*envelope;
 }
}
if(i===subSlot&&now<subUntil&&subUntil-now>4200){
 const progress=(5000-(subUntil-now))/800;
 m.arms[0].rotation.x=-1.8*Math.sin(Math.PI*progress);
}
if(i<11)m.bootMat.color.set(document.getElementById('ofBoot').value);
 if(slideVisual?.i===i&&now<slideVisual.until){
 m.group.rotation.x=-Math.sin((slideVisual.until-now)*Math.PI/500)*1.25;
 m.legs[0].rotation.x=-1.1;m.legs[1].rotation.x=-.65;
}else if(m.userDataSlide)m.group.rotation.x=0;
m.userDataSlide=slideVisual?.i===i&&now<slideVisual.until;
m.x=x;m.z=z});const bx=(ballPos.x-50)*1.05,bz=(ballPos.y-50)*.68;const f=flight,t=f?Math.min(1,f.elapsed/f.duration):0,alt=f?(f.kind==="pass"?kickBounceHeight(f,t):(f.height||0)):0;ballMesh.position.set(bx,.22+alt,bz);ballMesh.rotation.z-=(bx-prevBallX)/.22;ballMesh.rotation.x+=(bz-prevBallZ)/.22;prevBallX=bx;prevBallZ=bz;const sk=score.join(':');if(prevScore&&sk!==prevScore&&score[0]+score[1]>prevScore.split(':').reduce((a,b)=>a+Number(b),0)){netAt=now;cheerUntil=now+4500;netSide=score[0]>Number(prevScore.split(':')[0])?1:-1;}prevScore=sk;nets.forEach((n,i)=>n.position.x=netBase[i]+(Math.sign(netBase[i])===netSide?Math.sin((now-netAt)*.025)*.22*Math.max(0,1-(now-netAt)/1000):0));if(restartMode!==prevRestart&&restartMode){boyAt=now;prevRestart=restartMode;}else if(!restartMode)prevRestart=null;const supply=typeof restartSupply!=='undefined'?restartSupply:null;const collecting=restartMode==='throw'&&supply&&now<supply.readyAt;boy.visible=!!collecting;supplyBalls.forEach((b,i)=>{b.visible=!supply||supply.stock[i];});const edge=bz<0?-36:36;
if(collecting){
 const t=Math.max(0,Math.min(1,(now-supply.startedAt)/Math.max(1,supply.readyAt-supply.startedAt))),sx=supply.slot<0?bx-5:([14,38,62,86][supply.slot]-50)*1.05;
 const run=Math.min(1,t/.72),px=sx+(bx-sx)*run;
 boy.position.set(px,0,edge);boy.rotation.y=t<.72?Math.sign(bx-sx||1)*Math.PI/2:Math.atan2(0,bz-edge);
 const gait=t<.72?Math.sin(run*Math.max(8,Math.abs(bx-sx)*5))*.65:0;
 boyLegs.forEach((l,j)=>l.rotation.x=gait*(j?1:-1));boyArms.forEach((a,j)=>a.rotation.x=t<.72?-1.1:-1.1- Math.sin((t-.72)/.28*Math.PI)*.8);
 spare.visible=t<.72;spare.position.set(0,1.1,.38);
 const hand=Math.max(0,(t-.72)/.28);
 ballMesh.visible=t>=.72;ballMesh.position.set(px+(bx-px)*hand,1.1+.75*hand,edge+(bz-edge)*hand);
}else{ballMesh.visible=true;spare.visible=false;if(restartMode==='throw')ballMesh.position.y=1.85;}
particles.visible=!lowEffects&&weather.selectedIndex>0;if(particles.visible){for(let i=1;i<drops.length;i+=3){drops[i]-=weather.selectedIndex===1?.45:.08;if(drops[i]<0)drops[i]=25}wg.attributes.position.needsUpdate=true;}const ce=typeof cardEvent!=='undefined'?cardEvent:null;cardRef.visible=!!ce&&now-ce.at<2600;if(cardRef.visible){cardRef.position.set((ce.x-50)*1.05-1.5,0,(ce.y-50)*.68+1.5);const age=now-ce.at;refCard.material.color.set(ce.red&&(!ce.secondYellow||age>950)?0xff2020:0xffdd00);refCard.position.y=2.08+Math.sin(Math.min(1,age/300)*Math.PI/2)*.18;cardRef.rotation.y=Math.atan2(camera.position.x-cardRef.position.x,camera.position.z-cardRef.position.z);}updateMatchRef(now,bx,bz,cardRef.visible);updateCoaches(now,bx,bz);if(!lowEffects){animateCrowd(now);updateStadiumTV(now)}updateLED(now);
for(const bottle of waterBottles){
 const pos=bottle.g.position;
 if(Math.abs(bx)>51&&Math.sign(bx)===Math.sign(pos.x)&&Math.abs(bz-pos.z)<.48&&alt<.5)bottle.fallen=true;
 if(kickoffSide)bottle.fallen=false;
 bottle.g.rotation.z+=((bottle.fallen?Math.PI/2:0)-bottle.g.rotation.z)*.18;
}
const cameraBlend=1-Math.exp(-6*Math.max(.001,Math.min(.05,(now-prevFrame)/1000||.016)));prevFrame=now;selection.position.set(models[activePlayer].group.position.x,.08,models[activePlayer].group.position.z);const tracked=models[activePlayer]?.group.position;const targetX=pressureClamp(bx+attackSign*3,-48,48),targetZ=pressureClamp(bz,-26,26);cx+=(targetX-cx)*cameraBlend;cz+=(targetZ-cz)*cameraBlend;if(restartMode!=='penalty')penaltyKey='';if(typeof goalCelebration!=='undefined'&&goalCelebration&&now-goalCelebration.at<3600&&models[goalCelebration.i]){const q=models[goalCelebration.i].group.position;camera.position.set(q.x-7,3.8,q.z+8);camera.lookAt(q.x,1.2,q.z);}else if(restartMode==='corner'){const dir=possession==='home'?1:-1;camera.position.set(bx-dir*4,3.6,bz+Math.sign(bz)*5);camera.lookAt(dir*44,1,0);}else if(restartMode==='penalty'){const shooter=players[possession==='home'?activePlayer:awayCarrier];if(shooter){const dir=possession==='home'?1:-1;const pk=possession+':'+score.join(':');if(pk!==penaltyKey){penaltyKey=pk;penaltySince=now;}const pt=now-penaltySince;if(pt<900){camera.position.set(dir*47,2.1,5);camera.lookAt(dir*52,1.3,0);}else{camera.position.set((shooter.x-50)*1.05-dir*9,4,(shooter.y-50)*.68);camera.lookAt(dir*52,1,0);}}}else if(restartMode==='keeper'){
 const dir=possession==='home'?1:-1,keeper=models[dir===1?0:11];
 camera.position.set(keeper.x-dir*11,6,keeper.z);camera.lookAt(keeper.x+dir*18,1,keeper.z)}else if(follow){const localZoom=(.84+zoomFactor*.025)*pitchRatio;camera.position.set(cx,24/localZoom,cz+attackSign*34/localZoom);camera.lookAt(cx,0,cz)}else{camera.position.set(0,92,attackSign*40);camera.lookAt(0,0,0)}for(const o of scene.children)if(o.userData.flag)o.rotation.y=Math.sin(now*.003)*.22;const scale=pitchRatio;scene.scale.setScalar(scale);camera.position.x*=scale;camera.position.z*=scale;camera.position.y*=scale;scene.fog.near=180*scale;scene.fog.far=350*scale;
 // Walk out in two files during the opening countdown, without moving match positions.
 if(kickoffSide==='home'&&seconds===0&&kickoffAt>now&&!document.body.classList.contains('of-reduced')){
  const t=Math.max(0,1-(kickoffAt-now)/3000);
  if(t<.86){
   camera.position.set(5,3.5,-25);
   camera.lookAt(0,1,-36);camera.position.multiplyScalar(pitchRatio);
   models.forEach((m,i)=>{
    const row=i%11;
    m.group.position.set(i<11?-1.2:1.2,0,-37-row*1.4+t*6);
    m.group.rotation.y=0;
    m.legs.forEach((leg,j)=>leg.rotation.x=.48*Math.sin(t*17+row+j*Math.PI));
   });
  }else{
   models.forEach(m=>m.group.position.set(m.x,0,m.z));
  }
 }
 victory(now);renderer.render(scene,camera);drawNames();const isShot=!!(flight&&flight.kind!=='pass'&&flight.awardShooter!=null);if(now-replaySample>=1000/30){replaySample=now;replayFrames.push({p:models.map(m=>[m.group.position.x,m.group.position.y,m.group.position.z,m.group.rotation.x,m.group.rotation.y,m.group.rotation.z,m.legs[0].rotation.x,m.legs[1].rotation.x,m.arms[0].rotation.x,m.arms[1].rotation.x]),b:ballMesh.position.toArray()});if(replayFrames.length>100)replayFrames.shift();}if(isShot&&!replayWasShot){replayShotScore=score.join(':');replayShotSaves=stats.saves;replayLast={side:flight.side,power:flight.power??0,target:flight.targetY};}if(replayWasShot&&!isShot&&replayFrames.length>8){replayOutcome=score.join(':')!==replayShotScore?'GOAL':stats.saves>replayShotSaves?'SAVE':'SHOT / MISS';replayPending=replayOutcome==='GOAL'||(replayOutcome==='SAVE'&&(replayLast?.power??0)>=.8&&Math.abs((replayLast?.target??50)-50)>=3);if(b4Shot)b4Reaction={...b4Shot,outcome:replayOutcome,at:now};}if(replayPending&&!paused&&(!b4Reaction||now-b4Reaction.at>1100)){replayPending=false;replayClip=replayFrames.slice(-75);replayStart=now;replayPause=paused;paused=true;replayBanner.firstChild.textContent='INSTANT REPLAY · '+replayOutcome+' ';replayBanner.style.display='block';}replayWasShot=isShot;}requestAnimationFrame(frame);
}catch(e){world.style.visibility='';note.textContent='3D unavailable on this device or network; classic view remains available.';console.warn('O Football 3D',e)}
})();
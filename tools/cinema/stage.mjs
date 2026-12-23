// Original off-line match film. World units are metres. All poses depend on the film clock.
import * as T from '../../assets/vendor/three/build/three.module.min.js';
const W=+(new URLSearchParams(location.search).get('w')||1280),H=W*9/16;
const out=document.querySelector('canvas');out.width=W;out.height=H;
const ctx=out.getContext('2d'),R=new T.WebGLRenderer({antialias:W<1920,preserveDrawingBuffer:true});
R.setSize(W,H);
const S=new T.Scene(),C=new T.PerspectiveCamera(42,W/H,.04,340);
const {sin,cos,PI,max,min,abs}=Math,tau=PI*2;
const V=(...a)=>new T.Vector3(...a),clamp=t=>min(1,max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t));
let seed=120;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
S.background=new T.Color(0x030912);S.fog=new T.FogExp2(0x112645,.0064);
const sky=new T.HemisphereLight(0xf0f8ff,0x8c9792,1.45),key=new T.DirectionalLight(0xfff3dd,2.15),rim=new T.DirectionalLight(0xb7edff,2.7);
key.position.set(5,8,4);rim.position.set(-3,4,-6);S.add(sky,key,rim);
function texture(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=1;return tex;
}
function mesh(g,m,x,y,z){const obj=new T.Mesh(g,m);obj.position.set(x,y,z);S.add(obj);return obj}
const basic=color=>new T.MeshBasicMaterial({color});
function box(x,y,z,w,h,d,color){return mesh(new T.BoxGeometry(w,h,d),basic(color),x,y,z)}
const grass=texture(2048,2048,(a,w,h)=>{
 a.fillStyle='#307557';a.fillRect(0,0,w,h);
 for(let i=0;i<18;i+=2){a.fillStyle='#296849';a.fillRect(i*w/18,0,w/18,h)}
 for(let i=0;i<350000;i++){a.fillStyle=rand()<.5?'#00102a33':'#acdc7b30';a.fillRect(rand()*w,rand()*h,1+rand()*2,rand()*6)}
});
const field=mesh(new T.PlaneGeometry(118,80),new T.MeshLambertMaterial({map:grass}),0,0,0);field.rotation.x=-PI/2;
const lines=[];
function line(x,z,u,v){lines.push(x,.01,z,u,.01,v)}
function rect(x,z,w,d){line(x,z,x+w,z);line(x,z,x,z+d);line(x+w,z,x+w,z+d);line(x,z+d,x+w,z+d)}
function circle(x,z,r){for(let i=0;i<100;i++){const a=i*tau/100;line(x+r*cos(a),z+r*sin(a),x+r*cos(a+tau/100),z+r*sin(a+tau/100))}}
rect(-52.5,-34,105,68);line(0,-34,0,34);circle(0,0,9.15);circle(0,0,.16);
for(const k of [-1,1]){
 rect(k*52.5,-20.16,-k*16.5,40.32);rect(k*52.5,-9.16,-k*5.5,18.32);circle(k*41.5,0,.17);
 for(const z of [-3.66,3.66])box(52.5*k,1.22,z,.115,2.44,.115,0xf6ffff);
 box(k*52.5,2.44,0,.12,.12,7.43,0xffffff);
}
const markings=new T.BufferGeometry();
const vertices=[];
for(let i=0;i<lines.length;i+=6){
 const [x,y,z,u,_,v]=lines.slice(i,i+6),d=Math.hypot(u-x,v-z),a=(v-z)*.06/d,b=(x-u)*.06/d;
 vertices.push(x+a,y,z+b,u+a,y,v+b,x-a,y,z-b,x-a,y,z-b,u+a,y,v+b,u-a,y,v-b)
}
markings.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
mesh(markings,new T.MeshBasicMaterial({color:0xdfefe0,side:T.DoubleSide}),0,0,0);
const net=mesh(new T.PlaneGeometry(7.32,2.44,55,19),new T.MeshBasicMaterial({color:0xcde5ef,wireframe:true,transparent:true,opacity:.63}),54.25,1.22,0);
net.rotation.y=-PI/2;
for(const k of [-1,1])mesh(new T.PlaneGeometry(1.75,2.44,13,19),net.material,53.375,1.22,3.66*k);
mesh(new T.PlaneGeometry(1.75,7.32,13,55),net.material,53.375,2.44,0).rotation.x=-PI/2;
function ripple(t){
 const p=net.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const d=Math.hypot(p.getX(i)-2.74,p.getY(i)-.88);
  p.setZ(i,t<0?0:-1.12*Math.exp(-1.3*d-3*t)*sin(21*t-1.5*d)*min(1,t*30))
 }
 p.needsUpdate=true;
}
// Elliptical bowl with individually placed fans and animated supporter flags.
const points=[],colors=[],flags=[],lamps=[];
const palette=[0x1d3869,0x224f95,0xac2842,0xf2faff,0x7685a1,0x82c6f5,0x7e1f3f,0x192537];
for(let row=0;row<49;row++){
 const y=1+row*.54+(row>24?2:0);
 for(let j=0;j<860;j++){
  if(j%43<2)continue;
  const a=j*tau/860,x=cos(a)*(76+row*.62),z=sin(a)*(47+row*.65);
  if(abs(x)<4&&z<0&&row<9)continue;
  points.push(x,y+rand()*.4,z);
  const c=new T.Color(palette[Math.floor(rand()*8)]).multiplyScalar(rand()*.84+.16);
  colors.push(c.r,c.g,c.b);
  if(row%8===0&&j%43===10){
   const flag=box(x,y+1.6,z,1.65,.96,.04,j%2?0xd62442:0x3061db);
   flag.rotation.y=PI/2-a;flags.push(flag)
  }
 }
}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
const crowd=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:1.3}));S.add(crowd);
const glow=texture(128,128,a=>{const g=a.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'white');g.addColorStop(.1,'#bcf4ffad');g.addColorStop(.36,'#71b9ff40');g.addColorStop(1,'#0054ff00');a.fillStyle=g;a.fillRect(0,0,128,128)});
for(let j=0;j<56;j++){
 const a=tau*j/56;
 for(const [y,x,z,w,h,col] of [[15,91,63,11,1.3,j%3?0x125678:0xc1f94e],[30,102,74,13,2,0x19304e],[.7,83,50,9,1.28,j%4?0x091f36:0x99ed56]]){
  if(y<1&&j>=6&&j<=10)continue;
  const bar=box(cos(a)*x,y,sin(a)*z,w,h,.32,col);bar.rotation.y=Math.atan2(-x*sin(a),z*cos(a));
 }
 if(j%2)continue;
 const x=cos(a)*88,z=sin(a)*60;
 const lamp=box(x,28,z,8,.68,.35,0xffffff);lamp.rotation.y=PI/2-a;
 const flare=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false}));
 flare.position.set(x*.99,28,z*.99);flare.scale.set(29,15,1);S.add(flare);lamps.push([lamp,flare]);
}
box(0,2,-46,7,4,.5,0x040a15);
for(const k of [-1,1]){box(k*3.2,2,-43,.3,4,7,0x102236);box(k*3,2,-40,.12,4,.12,0xbaff42)}
box(0,4,-43,6.5,.3,7,0x153956);
const shadowMap=texture(128,128,a=>{const g=a.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#041318ce');g.addColorStop(1,'#04131800');a.fillStyle=g;a.fillRect(0,0,128,128)});
const shadows=Array.from({length:24},()=>{const m=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),0,.017,0);m.rotation.x=-PI/2;return m});
const ballMap=texture(512,256,(a,w,h)=>{
 a.fillStyle='#f4f5e9';a.fillRect(0,0,w,h);
 for(let i=0;i<4;i++)for(let j=0;j<8;j++){
  a.save();a.translate(j*64+(i%2)*32,32+i*64);a.rotate(i+j);a.beginPath();
  for(let k=0;k<5;k++)a.lineTo(19*cos(k*tau/5),19*sin(k*tau/5));
  a.closePath();a.fillStyle=j%3?'#081638':'#2253b1';a.fill();a.strokeStyle='#71ae80';a.lineWidth=2;a.stroke();a.restore()
 }
});
const ball=mesh(new T.SphereGeometry(.111,28,20),new T.MeshPhongMaterial({map:ballMap}),0,.113,0);
function kick(x,y,z,roll){
 ball.position.set(x,y,z);ball.rotation.set(roll*.13,roll*.34,-roll);
 const shade=shadows[23];shade.visible=true;shade.position.set(x,.018,z);shade.scale.set(.41+y*.1,.29+y*.1,1);shade.material.opacity=1/(1+y)
}
// Articulated kit models. Unit cylinders and spheres are batched across both elevens.
const shapes=[new T.SphereGeometry(1,10,8),new T.CylinderGeometry(.82,1,1,10),new T.SphereGeometry(1,18,14)];
const batches=shapes.map(g=>{
 const m=new T.InstancedMesh(g,new T.MeshPhongMaterial({shininess:9,specular:0x10131b}),1800);
 m.frustumCulled=false;S.add(m);return m
});
const o=new T.Object3D(),up=V(0,1,0),root=new T.Object3D();
function part(k,p,w,h,d,col,r){
 const batch=batches[k],i=batch.count++;
 o.position.copy(p);o.scale.set(w,h,d);o.rotation.set(0,0,0);
 if(r)o.quaternion.setFromUnitVectors(up,r);
 o.updateMatrix();o.matrix.premultiply(root.matrix);
 batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color(col));
}
function limb(a,b,w,col){
 const dir=b.clone().sub(a);
 part(1,a.clone().lerp(b,.5),w,dir.length()+.024,w,col,dir.normalize());
 part(0,b,w*.83,w*.83,w*.83,col);
}
function player(i,x,z,yaw,pose='idle',phase=0,k=0){
 const white=i>=11,keeper=i===11,ref=i===22,hero=i===0;
 const shirt=ref?0xf5bb23:keeper?0x07d8a1:white?0xebf0fa:0x103fd2;
 const trim=ref||keeper?0x142036:white?0xfcfcff:0xe91e42;
 const shorts=ref||keeper?0x101624:white?0xe4effb:0x091c73;
 const skin=[0xb86846,0x693b2c,0xdc936b,0x7d462d,0xe8b08c,0x975236][i%6];
 const hair=i%6===4?0x6f4829:0x19151b;
 const run=['run','scissors','cut','flick'].includes(pose),walk=pose==='walk',cheer=pose==='cheer',slide=pose==='slide',dive=pose==='dive',shoot=pose==='shoot';
 const grief=pose==='disbelief',sob=grief?ease((phase/7.6-28.41)/.68):0;
 const bike=pose==='bike',kneel=pose==='kneel'||grief,slip=pose==='slip';
 const rise=grief?1-sob:1-ease(k/.081)+ease((k-.46)/.37),fall=ease((k-.12)/.42)*(1-ease((k-.58)/.42));
 const stride=sin(phase),speed=run?1:walk?.45:0;
 const lift=cheer?.29*max(0,sin(phase)):0;
 const ground=bike?.93+.41*sin(PI*clamp(k/.65))-.70*ease((k-.59)/.4):
 kneel?.534+.40*rise:slip?.93-.57*fall:slide?.22:dive?.76+.78*sin(k*PI)-.52*k*k:keeper?.71:.934;
 const footwork=['scissors','cut','sole','jab'].includes(pose);
 const shift=footwork?sin(PI*k):0;
 const hip=ground-.127*shift+lift+speed*.045*(-cos(phase*2));
 const lean=grief?sob*(.45+.055*sin(phase*1.8)):kneel?-.23*(1-rise):slip?.45*fall:slide?-.96:keeper?.3:run?.25:walk?.08:shoot?.22:.015;
 root.position.set(x,hip,z);root.rotation.set(footwork?.24*sin(tau*k):dive?(yaw===-PI?1:-1)*k*1.47:slip?.65*fall:0,-yaw,bike?1.55*ease(k/.58):0,'YXZ');
 root.scale.setScalar(.978+.017*(i%4));root.updateMatrix();
 const shadow=shadows[i];shadow.visible=true;shadow.position.set(x,.02,z);shadow.scale.set(2.15,1.19,1);
 const at=(h,side=0,fwd=0)=>V(h*sin(lean)+fwd,h*cos(lean),side);
 const head=at(.774,0,.049);
 part(0,at(.01),.142,.158,.197,shorts);
 limb(at(.51),at(.66,0,.033),.073,skin);
 part(0,at(.313),.153,.355,.238,shirt);
 part(0,at(.463),.147,.178,.278,shirt);
 limb(at(.08),at(.466),.182,shirt);
 if(!white&&!ref)for(const sign of [-1,1]){
  for(const side of [-.118,.118])part(0,at(.317,side,sign*.113),.048,.269,.051,trim,V(sin(lean),cos(lean),0));
 }
 part(2,head,.132,.176,.128,skin);
 part(0,head.clone().add(V(.044,-.072,0)),.105,.1,.103,skin);
 part(2,head.clone().add(V(-.021,.092,0)),.147,.105,.139,hair);
 part(0,head.clone().add(V(-.099,.024,0)),.062,.13,.121,hair);
 if(i%3===0)for(let n=0;n<13;n++)part(0,head.clone().add(V(.1*cos(n*2.4),.16+.018*sin(n),.09*sin(n*2.4))),.052,.048,.05,hair);
 part(0,head.clone().add(V(.134,-.02,0)),.027,.04,.025,skin);
 part(0,head.clone().add(V(.144,-.079,0)),.008,.008,.038,0x71392d);
 for(const s of [-1,1]){
  part(0,head.clone().add(V(-.013,0,s*.129)),.025,.043,.021,skin);
  part(0,head.clone().add(V(.126,.009,s*.046)),.012,.011,.017,0x211b1c);
  part(0,head.clone().add(V(.121,.039,s*.049)),.011,.008,.036,hair);
  const a=V(0,0,s*.091),sw=stride*s;
  const angle=bike?(s===1?.14+2.05*ease((k-.23)/.47):.18+1.66*ease(k/.32)-1.74*ease((k-.32)/.34)):
   slip?s*fall*1.29:kneel?.16*(1-rise):slide?1.41+(s===1?-.75:0):keeper&&!dive?.87:shoot&&s===1?-.47+1.69*k:speed*(sw*.77+.25)+.13;
  const bend=bike?(s===1?1.26*(1-ease((k-.28)/.28)):.28+.7*ease((k-.4)/.3)):
   kneel?1.76*(1-rise)+.15*rise:slip?.27:slide?s===1?.8:0:keeper&&!dive?1.53:shoot&&s===1?1.23*(1-k):.22+speed*1.33*max(0,-cos(phase)*s);
  const knee=a.clone().add(V(.431*sin(angle),-.431*cos(angle),s*(keeper?.2:.025)));
  const ankle=knee.clone().add(V(.441*sin(angle-bend),-.441*cos(angle-bend),s*(keeper?.096:.037)));
  if(!dive&&!cheer&&!bike)ankle.y=max(-hip+.07,ankle.y);
  if(slip){knee.y=max(knee.y,.08-hip)}
  if(kneel){ankle.y=-hip+.084}
  if(footwork){
   const f=pose==='scissors'?clamp(2*k-(s===1?0:1)):k;
   const arch=sin(PI*f);
   ankle.set(.04-.13*shift,.097-hip,s*.155);
   if(pose==='scissors'){
    ankle.x+=.58*arch;
    ankle.z=s*(.155-.34*sin(tau*f));
    ankle.y+=.316*arch;
   }else if(s===1){
    if(pose==='sole')ankle.set(.06+.315*arch,.096-hip+.227*arch,.14+.33*sin(tau*f));
    if(pose==='cut')ankle.set(.04+.348*arch,.097-hip+.105*arch,.15+.39*sin(tau*f));
    if(pose==='jab')ankle.set(.04+.68*arch,.096-hip+.085*arch,.17-.19*arch);
   }
   // Bend the knee forward around the ankle target using two equal leg links.
   const span=ankle.clone().sub(a),axis=span.clone().normalize();
   const bendDir=V(1,0,0).addScaledVector(axis,-axis.x).normalize();
   knee.copy(a).lerp(ankle,.5).addScaledVector(bendDir,Math.sqrt(max(.001,.44**2-span.lengthSq()/4)));
  }else if(pose==='flick'){
   const flip=ease((k-.56)/.44);
   ankle.set(s===1?-.04-.32*flip:.1,-hip+.094+(s===1?.46*flip:0),s*.12);
   knee.set(.14,-.38+.11*flip,s*.1);
  }else if(pose==='gate'){
   ankle.set(.06,-hip+.095,s*.39);knee.set(.16,-.37,s*.25);
  }
  if(slide){ankle.y=-.14;knee.y=0}
  limb(a,knee,.091,skin);limb(a,a.clone().lerp(knee,.69),.116,shorts);
  limb(knee,ankle,.072,white?shirt:shorts);
  limb(knee.clone().lerp(ankle,.14),knee.clone().lerp(ankle,.24),.08,trim);
  const boot=ankle.clone().add(V(.072,-.022,0));
  part(0,boot,.156,.068,.076,hero?0xfeac2f:white?0xe9365a:0xafe84c);
  part(0,boot.clone().add(V(0,-.047,0)),.15,.019,.077,0x101e2b);
  for(let j=-1;j<=1;j++)part(0,boot.clone().add(V(.088*j,-.067,.033*s)),.012,.016,.013,0x243142);
  const shoulder=at(.515,s*.218);
  let elbow=shoulder.clone().add(V(-.067-.244*sw*speed,-.273+.1*speed,s*.09));
  let wrist=elbow.clone().add(V(.12+.111*speed,-.212+.217*speed,s*.012));
  if(footwork){
   elbow.add(V(.12*shift,.17*shift,s*.13*shift));
   wrist.add(V(.14*shift,.31*shift,s*.24*shift));
  }else if(pose==='disbelief'){
   const f=ease((phase/7.6-28.41)/.66);
   elbow.lerp(shoulder.clone().add(V(.17,.116,s*.197)),f);
   wrist.lerp(head.clone().add(V(.175,-.035,s*.083)),f);
  }else if(bike||slip||kneel){
   elbow=shoulder.clone().add(V(.04,-.11,s*.27));
   wrist=elbow.clone().add(V(.09,-.04,s*.24));
   if(kneel){
    const fold=ease((k-.56)/.18),hush=ease((k-.96)/.17);
    elbow.lerp(V(.22,.31,s*.21),fold);
    wrist.lerp(V(.20,.40+s*.045,-s*.155),fold);
    wrist.y+=.045*sin(phase*1.4)*fold*(1-hush);
    if(s===1){
     elbow.lerp(V(.307,.43,.166),hush);
     wrist.lerp(V(.239,.628,.014),hush);
     if(hush>.1)limb(wrist,wrist.clone().add(V(-.026,.13*hush,0)),.023,skin);
    }
   }
  }else if(pose==='lift'){
   elbow=shoulder.clone().add(V(.26*cos(k),.26*sin(k),s*.10));
   wrist=elbow.clone().add(V(.235*cos(k+.24),.235*sin(k+.24),-s*.125));
   if(s===1){
    const center=wrist.clone();center.z=0;
    part(1,center,.16,.23,.16,0xffbe2f);
    part(0,center.clone().add(V(0,.128,0)),.181,.113,.181,0xffe785);
    part(1,center.clone().add(V(0,-.19,0)),.048,.18,.048,0xffc035);
    part(1,center.clone().add(V(0,-.29,0)),.114,.068,.114,0x132244);
    part(1,center.clone().add(V(0,-.255,0)),.11,.025,.11,0xffc045);
   }
  }else if(cheer||dive||ref&&s===1){
   elbow=shoulder.clone().add(V(.034,.21,s*.20));
   wrist=elbow.clone().add(V(.035,.25,s*(.09+.08*sin(phase))));
   if(dive && s<0){
    const reach=ease(k*1.85);
    elbow.lerp(shoulder.clone().add(V(.015,.30,-.022)),reach);
    wrist.lerp(shoulder.clone().add(V(.038,.59,-.042)),reach)
   }
  }else if(keeper||shoot){
   elbow=shoulder.clone().add(V(.01,-.157,s*.255));wrist=elbow.clone().add(V(.086,-.137,s*.214))
  }
  limb(shoulder,elbow,.066,skin);limb(shoulder,shoulder.clone().lerp(elbow,.67),.09,shirt);
  part(0,shoulder,.096,.105,.092,shirt);
  limb(elbow,wrist,.053,skin);part(0,wrist,keeper?.082:.052,keeper?.113:.078,.052,keeper?0xffdc57:skin);
 }
}
function cam(position,target,fov=39,roll=0){
 C.position.set(...position);C.lookAt(...target);C.rotateZ(roll);C.fov=fov;C.updateProjectionMatrix();
}
const logo=new Image();logo.src='../../assets/cinema/orbit.png';await logo.decode();
function text(str,x,y,size,col='white',align='center',weight=800){
 ctx.font=weight+' '+size+'px "DejaVu Sans",sans-serif';ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(str,x,y)
}
function brand(t,closing){
 const p=clamp(t/(closing?3:4));
 ctx.fillStyle='#081520';ctx.fillRect(0,0,1280,720);
 const scale=(closing?.87:.99)+p*.12;
 ctx.save();ctx.translate(640,closing?268:307);ctx.scale(scale,scale);
 ctx.globalAlpha=ease(t*2.3);
 // Extend just the backdrop into the surrounding vignette. Preserve the supplied mark.
 const bg=ctx.createLinearGradient(0,-152,0,152);
 bg.addColorStop(0,'#0c161e');bg.addColorStop(1,'#0d282d');
 ctx.fillStyle=bg;ctx.fillRect(-840,-580,1680,1160);
 ctx.drawImage(logo,-260,-152,520,304);
 ctx.restore();
 const vignette=ctx.createRadialGradient(640,286,113,640,286,660);
 vignette.addColorStop(0,'#03121c00');vignette.addColorStop(1,'#01050af8');ctx.fillStyle=vignette;ctx.fillRect(0,0,1280,720);
 ctx.save();ctx.translate(640,closing?268:307);ctx.rotate(-.505);
 const a=-2.6+ease(t/2.3)*tau;
 const x=154*scale*cos(a),y=39*scale*sin(a);
 const flare=ctx.createRadialGradient(x,y,0,x,y,76);
 flare.addColorStop(0,'#ffffff');flare.addColorStop(.09,'#d7ff68');flare.addColorStop(1,'#aaff0000');
 ctx.globalAlpha=sin(PI*clamp(t/2.3));ctx.fillStyle=flare;ctx.fillRect(x-76,y-76,152,152);ctx.restore();
 ctx.globalAlpha=ease((t-.37)*2.4);
 text('O FOOTBALL',640,closing?485:548,68);
 if(closing){
  const message='go to ofootball.pages.dev',n=Math.floor(clamp((t-.25)/1.56)*message.length);
  ctx.font='bold 39px "DejaVu Sans Mono",monospace';ctx.textAlign='left';
  const left=640-ctx.measureText(message).width/2;
  ctx.fillStyle='#c1ff4a';ctx.fillText(message.slice(0,n),left,566);
  if(n<message.length||sin(t*13)>0)ctx.fillRect(left+ctx.measureText(message.slice(0,n)).width+4,533,3,39);
 }
 ctx.globalAlpha=1
}
function spread(time,front=0){
 for(let i=1;i<22;i++){
  if(i===11||i===12||i===1)continue;
  const away=i>10,n=i%11;
  const x=away?front+3+(n%3)*3:front-12-(n%3)*5;
  const z=(n%2?-1:1)*(6+2*n);
  player(i,x+.72*sin(time+i),z,away?PI:0,'walk',time*5+i)
 }
}
function walkout(t){
 kick(0,.113,0,0);
 if(t<1){
  cam([-48+t*4,17-2*t,21-t*2],[5,4,0],61-t*3);
 }else if(t<4){
  const phase=(t-1)/3;
  for(let i=0;i<22;i++){
   const side=i<11?-1:1;
   player(i===11?21:i,side*(1.1+i%11*1.04),0,PI/2,'idle',t*1.5+i);
  }
  ball.visible=false;
  cam([-3+6*phase,2.05+phase,16.5+2*phase],[0,1.25,0],48);
  return;
 }else if(t<7){
  const q=(t-4)*4/3;
  for(let i=0;i<22;i++){
   const back=i%11,z=-42.2+q*2.28-back*1.32;
   if(z< -46)continue;
   player(i===11?21:i,i<11?-1.04:1.04,z,PI/2,'walk',q*6+i*.42)
  }
  cam([-.65+.26*q,1.17+.137*q,-37+2.26*q],[0,1.36,-42+2.26*q],48);
  return;
 }else if(t<8.06){
  const s=t-7;player(0,-1+s*1.65,-1,0,'walk',s*5);
  cam([-.1+s*1.54,.22,.36],[-1+s*1.65,.22,-1],28);return
 }else if(t<9.03){
  const q=t-8.06;kick(0,.114+.45*(1-clamp(q*1.8))**2+.06*abs(sin(max(0,q-.56)*14))*clamp((.95-q)*3),0,q);
  player(0,-.36,.19,0);cam([.89,.23,1.08],[0,.21,0],26);return
 }else if(t<9.86){
  player(22,0,0,1.05,'idle',t);cam([2,1.47,2],[0,1.49,0],28);return
 }else if(t<11){
  const a=t-9.86;if(a>.79){cam([8,6,38],[2,9,56],36);return}player(0,0,0,.45+.36*a);player(12,1.8,1,-2.61);
  cam([1.15-.4*a,1.69,1.36],[0,1.63,0],20);return
 }else{
  const q=ease((t-11)/3.8);cam([7*(1-q),3+q*21,9+q*25],[0,1-q,0],39+q*6);
 }
 for(let i=0;i<22;i++){
  const n=i%11,side=i<11?-1:1;
  player(i,side*(n===0?(i===0?.41:52.16):n===1?(i===1?51.6:9.7):7+(n%3)*11),n<2?0:(n%2?-1:1)*(5+n*1.6),side===-1?0:PI)
 }
}
const sparks=Array.from({length:145},(_,i)=>{
 const m=box(0,0,0,.041,.096,.009,[0xff3752,0xfde151,0x309aff,0xf2ffff][i%4]);
 m.visible=false;return m;
});
const pennant=box(52.48,1.51,33.73,.04,.36,.54,0xffdc2d);
box(52.48,.84,34,.045,1.68,.045,0xffffff);
function rush(t){
 const u=t-10;
 if(t>28.7){
  crowd.scale.set(1.12,1,1.15);
  crowd.material.size=.72;
 }
 const x=2.45*min(u,2)+3.94*max(0,u-2);
 const z=-1.48*ease((t-14.33)/.88)+.32*ease((t-15.4)/1.4);
 if(t<18){
  const step=u*10;
  player(0,x,z,-.52*sin(PI*clamp((t-14.33)/.88)),'run',step);
  kick(x+.62+.16*sin(step),.12+.065*abs(sin(step)),z+.095*cos(step*.5),u*30);
  const slip=clamp((t-14.7)/1.75);
  player(12,16.4+max(0,14.7-t)*2.6-.95*slip+max(0,t-16.45)*3,
   .12+max(0,14.7-t)*.8+.56*slip,t<14.7?PI+.28:PI+ease(slip)*PI,
   t<14.7||slip>=1?'run':'slip',step+1,slip);
  player(13,x-2.45+.19*u,z+1.21,0,'run',step+2);
  player(1,9+u*2.63,10,0,'run',step);
  player(11,52.2,-.55,PI);
  if(t<12)cam([x+.84,.2+u*.12,1.61],[x+.39,.27,0],33,-.045);
  else if(t<14.1)cam([x+5,1.26,3.2],[x+.27,.83,z],28,.02);
  else if(t<16.25)cam([x+1.7,1.58,6.32],[x+.35-1.48*ease(t-14.75),.75,-.62],32,-.025);
  else cam([x+4.62,1.17,z-1.9],[x,.92,z],27,.025);
 }else if(t<28.72){
  const p=clamp((t-18.7)/1.53),cross=clamp((t-22.32)/4.09),shot=clamp((t-26.41)/1.02);
  const ax=28.54+15.57*clamp((t-18)/6.5),az=-1.16+.51*ease((t-18)/5);
  const wx=30.04+2.31*min(t-18,4.32),wz=10-1.3*ease((t-18)/2);
  const k=clamp((t-25.47)/1.82);
  player(0,ax+.57*ease(k),az,PI*ease((t-24.3)/1.09),t<25.47?'run':'bike',u*10,k);
  player(1,wx,wz,-1.14*ease((t-21.61)/.71),t<22?'run':'shoot',u*11,ease((t-22)/.45));
  player(12,min(41.8,ax-2.65),az-1.35,0,t<24.7?'run':'idle',u*10);
  player(13,min(39.2,wx-2.4+clamp((t-18)/3)),wz+1.14,0,t<22.8?'run':'idle',u*10+2);
  player(14,46.5-1.32*ease((t-22)/4)+2.7*ease((t-24.6)/2.75),3.6-.8*ease((t-24)/3),PI+2.6*ease((t-24.4)/1.8),t<25?'walk':'run',t*5);
  player(2,min(41,24+2.8*(t-18)),-9,0,'run',u*11);
  const dive=ease((t-26.74)/1.06);
  player(11,52.15,.56-.6*cross+1.74*dive,PI,dive?'dive':'idle',t,dive);
  let bx=ax+.62,by=.135,bz=az;
  if(t>=18.7){
   const taps=sin((t-20.23)*9)*clamp((t-20.23)*6)*clamp((22.32-t)*4);
   bx=30.84*(1-p)+(wx+.49)*p+.16*taps;bz=az*(1-p)+(wz-.15)*p;by+=.26*sin(PI*p)+.076*abs(taps);
  }
  if(t>=22.32){
   bx=40.51+3.89*cross;by=.134+2.15*cross+2.61*4*cross*(1-cross);bz=8.55-9.33*cross;
  }
  if(t>=26.41){
   bx=44.4+9.91*shot-.78*ease((t-27.43)/.84);
   by=2.284-.16*shot+.086*sin(PI*shot)-1.97*clamp((t-27.43)/.74)**2;
   bz=-.78+3.77*shot-.29*ease((t-27.43)/1.15);
   ripple(t-27.43);
  }
  kick(bx,by,bz,t*31);
  if(t<20.23)cam([ax-7,9,16],[ax+1.6,.4,4.3],43);
  else if(t<22.32)cam([wx+3.6,1.1,wz+3.5],[wx,.85,wz-.21],30);
  else if(t<24.68)cam([35+1.9*(t-22.32),5.9,14],[43,2.12,1.9],43);
  else if(t<26.73)cam([44.6+1.18*(t-25.7),1.22,-6.3],[44.55,1.26+.55*(1-ease(t-24.68)),-.6],36);
  else if(t<27.31)cam([45,1.28,-3.8],[52.22,1.4,1],46);
  else cam([49.7,1.15,4.28],[53.36,1.64,2.32],39-2*(t-27.31),.02);
 }else if(t<34.02){
  ball.visible=false;
  player(11,52.33,2.1,PI);
  const v=t-28.72,run=v<1.22,slide=clamp((v-1.22)/1.14);
  const dist=run?3.99+(1.22-v)*7:3.99*(1-slide)**2;
  const cx=51.04-.34*dist,cz=32.92-.94*dist;
  const a=1.22+.27*ease(v/4),r=5.1-2.42*ease((v-1.33)/3.2);
  pennant.rotation.y=.58+.29*sin(9*t);
  player(0,cx,cz,a,run?'run':'kneel',11*v,(v-1.22)/3.26);
  for(let i=1;i<=4;i++){
   const d=max(1.9,20+i*2.3-v*5.8);
   player(i,50.8+(i%2?1:-1)*(1.1+.35*i),32.4-d,1.48,d>1.9?'run':'cheer',v*9+i)
  }
  const height=run?1.02:.76+.46*ease((v-2.6)/1.74);
  cam([cx+r*cos(a+.37-.21*ease(v/4)),height+.11,cz+r*sin(a+.37-.21*ease(v/4))],
      [cx+.42,height+.115*ease((v-3.25)/1.2),cz],run?31:39-8*ease((v-3.4)/1.6));
 }else{
  ball.visible=false;spread(t,21);
  cam([60-6*(t-34),10+9*(t-34),37],[30,3,4],57,.018);
 }
}
// Gold and blue pyrotechnics above the upper tier during the closing crane shot.
function finale(t){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let j=0;j<8;j++){
  const dt=t-.21*(j%4)-.72*Math.floor(j/4);
  if(dt<=0||dt>1.86)continue;
  const x=74+(j*397)%1160+t*28,y=48+j*31%105+12*t;
  const c=j%3===1?'#45bdff':'#ffb45b';
  const haze=ctx.createRadialGradient(x,y,0,x,y,140);
  haze.addColorStop(0,c+'75');haze.addColorStop(1,c+'00');
  ctx.globalAlpha=.85*clamp(1.5-dt);ctx.fillStyle=haze;ctx.fillRect(x-140,y-140,280,280);
  ctx.strokeStyle=c;ctx.lineWidth=1.8;
  for(let i=0;i<104;i++){
   const a=i*2.399+j,r=48+65*(.5+.5*sin(i*167.4)),speed=r*(1-Math.exp(-2.75*dt));
   ctx.globalAlpha=clamp(1.74-dt)*(.64+.34*cos(34*dt+i));
   const px=x+speed*cos(a),py=y+speed*sin(a)+dt*dt*29;
   ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-7*cos(a)/(dt+.5),py-7*sin(a)/(dt+.5)-dt*2.8);ctx.stroke();
  }
 }
 ctx.restore();
}
// Kickoff, right wing overlap, cutback and a far-post finish.
function attack(u){
 const x= min(44,2.5*u), z=-2.8*sin(PI*clamp(u/16));
 const w=-7+min(49,3.5*u), lane=12+3*sin(u*.34);
 const pass=clamp((u-5)/2), back=clamp((u-14)/2.5), shot=clamp((u-17.6)/1.1);
 const dive=clamp((u-17.88)/1.04), joy=u-19;
 const a=x+.54,b=w+.54;
 let bx=a+(b-a)*pass*(1-back),bz=z+(lane-z)*pass*(1-back);
 let by=.14+.44*sin(PI*pass)+1.14*sin(PI*back)+.065*abs(sin(6*u));
 if(u>=17.6){
  bx=44.54+9.6*shot-.75*ease(joy);
  bz=-3.06*shot;by=.14+1.77*shot+.26*sin(PI*shot)-1.77*clamp((u-18.7)/.8)**2;
  ripple(u-18.7);
 }
 kick(bx,by,bz,u*25);
 player(11,52.12,1.02*pass*(1-back)-1.94*dive,-PI,dive?'dive':'idle',u,dive);
 player(1,-51.6,0,0);
 const cx=x+max(0,joy)*.18,cz=z+max(0,joy)*1.55;
 player(0,cx,cz,joy>0?1.26:1.1*ease((u-4.5)/.5)*(1-ease(u-5)),
 joy>0?'cheer':u>17?'shoot':u>4.6&&u<5.2?'shoot':'run',u*10,u>17?ease((u-17.1)/.65):ease((u-4.6)/.54));
 player(2,w,lane,-1.6*ease(u-13),u<13.6?'run':u<14.5?'shoot':joy>0?'cheer':'idle',u*11,ease((u-13.6)/.55));
 for(let i=3;i<=10;i++){
  const depth=(i%3)*11;
  player(i,-7-depth+min(40,u*2.4),(i%2?-1:1)*(5+i*1.6),0,u<17?'run':'idle',u*9+i);
 }
 for(let i=12;i<=21;i++){
  const j=i-12,dx=j===0?9.7:7+(j%3)*11;
  const dz=j===0?0:(j%2?-1:1)*(5+(j+1)*1.6);
  const retreat=ease((u-10)/7);
  const line=[43,41,46,35,39,47,33,38,45,32][j];
  const side=[3,11,5,-7,13,-10,8,-17,16,-15][j];
  const px=dx+(46-dx)*clamp(u/17)+(line-46)*retreat;
  const pz=dz+(j===0?2.6:j===1?10-dz:-.36*dz)*ease(u/16);
  player(i,px,pz+(side-pz)*retreat,u<17?0:PI,u<17?'run':'idle',u*9+i);
 }
 if(u<3)cam([7+u,24-5*u,34-7*u],[x,0,z],45);
 else if(u<5)cam([x+3,.68,3+z],[x+.35,.64,z],34);
 else if(u<8)cam([bx-6,10,23],[bx,0,bz],46);
 else if(u<11)cam([w+3,1.3,lane+4],[w,.9,lane],31);
 else if(u<14)cam([w-6,5,lane+3],[w+3,1,7],52);
 else if(u<16.5)cam([35+2*(u-14),8,19],[42,1,6],49);
 else if(u<17.6)cam([x-4,1.35,2.2],[x+2,.9,-.48],39);
 else if(u<19.2)cam([49,2.5,9-(u-17.6)*2],[bx,1,bz],49);
 else if(u<23)cam([cx-.85+.64*cos(joy*.95),1.1,cz+3.4],[cx,1.24,cz],34);
 else cam([57,10+(u-23)*8,32],[41,3,2],54);
}
// One continuous counterattack, from the centre circle to the keeper's gloves.
function showcase(t){
 let x=min(41.26,1.7*t);
 // Decelerate into the plant, then drive out across the next lane.
 for(const [a,b,d] of [[0,3.33,1.5],[3.33,7,1.8],[7,10.25,1.5],[10.25,13.5,1.3],[13.5,18.73,1.55]]){
  if(t>=a&&t<b){const q=(t-a)/(b-a);x-=d*4*q*(1-q)}
 }
 const phase=t>=18.73?t*7.6:3.1*x+2.33*t;
 const side=.94*ease((t-5.5)/1.05)-1.95*ease((t-8.39)/1.12)+1.1*ease((t-11.37)/1.15);
 const s=side+1.31*ease((t-13.95)/.88)-1.31*ease((t-15)/1.24)-1.24*ease((t-20)/1.5)+1.15*ease((t-21.8)/1.63);
 const spin=ease((t-10.25)/1.67);
 let pose='run',k=0,yaw=tau*spin;
 let bx=x+.53+.115*sin(phase),bz=s+.1*sin(phase/2),by=.119+.057*abs(cos(phase));
 if(t>=3.33&&t<5.65){
  pose='scissors';k=ease((t-3.33)/2.32);
  bx=x+.418;bz=s+.052*sin(k*tau*2);by=.12;
 }else if(t>=7&&t<9.56){
  pose='cut';k=(t-7)/2.56;
  bz=s+.11+.52*sin(PI*k*2);bx=x+.57-.09*sin(PI*k);
 }else if(t>=10.25&&t<11.92){
  bx=x+.46*cos(yaw);bz=s+.46*sin(yaw);
 }else if(t>=13.5&&t<16.6){
  const q=ease((t-13.5)/3.1);
  bx=x+.54+1.33*sin(q*PI);bz=side;by=.124;
 }else if(t>=18.73&&t<20.18){
  k=(t-18.73)/1.45;pose='flick';
  bx=x+.54-.79*ease(k*1.48);bz=s;by=.12+.49*ease((k-.56)/.44);
 }else if(t>=20.18&&t<24.25){
  const f=(t-20.18)/4.07;
  bx=34.056+8.05*f;by=.61+.17*f+2.31*4*f*(1-f);bz=.086*(1-f);
 }
 if(t>23.74){pose='shoot';k=ease((t-23.74)/.7)*(1-ease((t-24.41)/.6))}
 if(t>=25.01)pose=t>28.41?'disbelief':'idle';
 if(t>=24.25){
  const a=clamp((t-24.25)/2.17),h=clamp((t-26.42)/2.7);
  bx=42.106+9.92*a+3.3*h;by=.78+1.27*a+.19*sin(PI*a)+1.32*h+2.07*sin(PI*h);bz=2.01*a+5.84*h;
  yaw=.18;
 }
 player(0,x,s,yaw,pose,phase,k);
 kick(bx,by,bz,t*15);
 // Approach and turn rather than shadowing the dribbler.
 for(const [id,when,lane] of [[15,5.96,-.35],[16,9.18,1.12],[17,11.71,-1.17],[18,14.55,.09],[19,21.42,.06]]){
  const u=t-when;
  if(u < -10||u>7)continue;
  const gate=id===18&&abs(u)<.79;
  const dx=when*1.7-(id===19?0:1.1)+(id===18?1.36:id===19?.54:.6)+max(0,-u-.45)*.88+max(u-1.04,0)*1.14;
  const dz=lane+min(4,max(-u-.4,0))*(id%2?.42:-.44)+.28*ease(u-1);
  player(id,dx,dz,PI+PI*ease((u+.18)/1.15),gate?'gate':'run',phase+id);
 }
 for(const i of [1,4,7,13,14,20]){
  const dir=i%2?1:-1;
  player(i,min(48,x+(i<11?-1:4)+i%4),dir*(7.9+i%4*2+(i===14||i===20?6:0))+sin(t+i),0,'run',phase+i);
 }
 const dive=ease((t-25.47)/1.78);
 player(11,52.08,.18+1.61*dive,PI,dive?'dive':'idle',phase,dive);
 if(t<3.33)cam([x+3.6,4.41-.88*t,6.2],[x+.34,.7,0],36,-.018);
 else if(t<5.67)cam([x+1.74,.49,s+1.52],[x+.28,.4,s],33,.018);
 else if(t<7)cam([x+3.5,1.26,3.61],[x,.87,s],33);
 else if(t<9.55)cam([x+2.51,.64,s-2.49],[x+.29,.58,s],31,-.021);
 else if(t<12.68){
  const a=.45+.74*(t-9.55);
  cam([x+4.72*cos(a),1.52+.77*sin(t-9.55),s+4.72*sin(a)],[x,.86,s],31);
 }else if(t<15.8)cam([x+2.3,.53,5.77],[x+.86,.82,.58],28,-.021);
 else if(t<18.73)cam([x-3,7,11],[x+2,.5,.25],39);
 else if(t<20.18)cam([x-1.56,.43,-1.74],[x,.36,s],33);
 else if(t<23.74)cam([x+.86,1.09,-8.71],[x+.62,1.51,s*.4],29,.028);
 else if(t<24.84)cam([41.87,1.12,3.32],[41.55,.96,0],34,-.025);
 else if(t<26.93)cam([46.6,.86,-2.13],[52.15,1.23,1.32],42);
 else if(t<28.42)cam([46.2,1.64,11.3],[52.86,2.42+1.29*ease(t-27),4.35],45);
 else {
  const v=t-28.42;
  player(3,40.4,-1.48,.31,'disbelief',phase-1.63);
  cam([45.26,1.42,1.19],[40.98,1.04-.29*ease(v),-.58],31-1.6*v);
 }
}
// Thirty seconds of open play. Each run is integrated from its starting
// velocity and acceleration, with a separate flight path after contact.
function duel(t){
 const ramp=(s,d)=>ease((t-s)/d);
 const run=(s,d,v,a)=>{const u=d*clamp((t-s)/d);return v*u+.5*a*u*u};
 const pace=t*11, p=clamp((t-5)/1.42),roll=clamp((t-10)/1.9),cut=clamp((t-18)/1.85);
 const x=-46+run(0,5,1.1,1)+.62*p+1.3*ramp(6.5,1.5)+run(8,2,.62,.13)
  +.55*roll+run(11.9,6.1,1.38,1.16)+.48*cut+run(19.85,6,1.52,1.42)+run(25.85,2,2,-.97);
 const z=4.85*ramp(6.5,3.43)-1.49*ramp(11.3,1.15)+.95*ramp(17.8,1.1)-3.89*ramp(19.21,1.22);
 const contact=clamp((t-6.23)/.43),cross=clamp((t-25.8)/.82),clear=clamp((t-26.62)/3.38);
 const stride=7*t+.87*(x+46);
 let bx=x+.61+.18*sin(stride),by=.12+.065*abs(cos(stride)),bz=z+.135*sin(stride*.5);
 let pose='run',k=0,yaw=.32*ramp(6.5,1.1)-.32*ramp(8.7,1);
 if(t>=5&&t<6.5){
  pose='scissors';k=p;bx=x+.42;by=.12;bz=0;
 }
 if(t>=6.45&&t<10){
  const h=clamp((t-6.45)/3.55);
  bx=-26.96+3.63*h;bz=4.85*(1-(1-h)**2);by=.12+.49*abs(sin(3*PI*h))*(1-h);
 }
 if(t>=10&&t<11.9){
  pose='sole';k=roll;
  bx=x+.61-.21*sin(PI*k);by=.12;bz=z+.14+.34*sin(tau*k);
 }
 if(t>=18&&t<19.85){
  pose='cut';k=cut;bx=x+.56;by=.12;bz=z+.14+.49*sin(tau*k);
 }
 if(t>=25.38&&t<26.3){pose='shoot';k=ramp(25.38,.54);yaw=-.48}
 if(t>=25.8){
  bx=41.1896+3.8304*cross-45*clear;bz=.42-2.8*cross+2.38*clear;
  by=.12+.45*sin(PI*cross)+.17*cross+6.5*4*clear*(1-clear)-.16*clear;
 }
 player(0,x,z,yaw,pose,stride,k);
 kick(bx,by,bz,stride*2.3);
 // First defender extends his near boot to the ball, then turns to chase.
 const stop=clamp((t-5.84)/1.29);
 player(12,-26.2+max(0,5.96-t)*1.12+run(7,9,1.65,.39),
  -2.1+2.1*ramp(4,2.2)+6.8*ramp(6.72,3.6),PI-PI*ramp(6.8,1.28),t>5.84&&t<7.13?'jab':'run',pace,stop);
 player(13,-22.06+max(0,11-t)*1.13+run(12.62,8,2.1,.56),5.15+.68*ramp(11,1.45),PI+PI*ramp(12,1.1),'run',pace+1);
 player(14,7.22+max(0,18-t)*.92+run(20.3,7,2.2,.74),4.41+.85*ramp(18,1.46),PI-PI*ramp(19.5,1.3),'run',pace+2);
 player(15,45.62+max(0,26.63-t)*.11,-2.38-max(0,26.65-t)*1.8,PI,t>26.12&&t<27.18?'shoot':'run',pace,ramp(26.12,.53));
 for(const j of [1,2,4,16,17,18]){
  const lane=(j%3-1)*10+(j<11?-8:7);
  player(j,min(46,-34+2.88*t+j%5*3),lane+sin(t*.9+j),0,'run',pace+j);
 }
 player(11,51.78,.23*z,PI);
 if(t<2.9)cam([x-6,7,16],[x+5,.65,0],48);
 else if(t<5)cam([x+2.7,.77,4.2],[x+.65,.75,0],36,-.045);
 else if(t<6.89)cam([-26.98,.47,2.2],[-26.97,.43,.12],41);
 else if(t<9.97)cam([-23,5,12],[-25,.36,3],36);
 else if(t<11.96)cam([x+1.66,.44,z+1.52],[x+.31,.36,z],33);
 else if(t<14.65)cam([x-3,2.02,z+4.2],[x+.38,.85,z],36);
 else if(t<18)cam([x+3.5,3.3,15],[x+2,.86,z],34,-.032);
 else if(t<20.58)cam([x-.62,1.13,z-3.35],[x+.62,.76,z],42,-.035);
 else if(t<23.9)cam([x-3.8,.86,z-2.65],[x+.48,.79,z],36,.029);
 else if(t<26.12)cam([x-2,5.6,13],[x+4,.64,-.3],41);
 else if(t<27.13)cam([43.58,1.14,2.51],[45,.75,-2.28],34);
 else cam([bx+6,10+6*clear,22],[bx,by*.7,bz],46);
}
function replay(t){
 rush(t);
 if(t<26.67){
  const a=.78+(t-25.75)*.75;
  cam([44.1+4.6*cos(a),1.36,4.6*sin(a)-.65],[44.33,1.51,-.61],41);
 }else{
  cam([48.1,1.08,-1.98],[52.25,1.57,1.32],49-9*(t-26.67));
 }
}

function paint(kind,t){
 sparks.forEach((m,i)=>{
  m.visible=kind==='ad'&&t>=29&&t<37;
  if(!m.visible)return;
  const u=t-29;
  m.position.set(45+(i*17%109)*.107+.62*sin(u*2+i),9-((i*2.3+u*(1.3+i%5*.13))%9),26+(i*13%83)*.087);
  m.rotation.set(i+u*4,u*2+i,u*3-i);
 });
 const ad=kind==='ad',brandShot=ad&&(t<4||t>=37);
 ctx.setTransform(W/1280,0,0,W/1280,0,0);
 if(brandShot)brand(t>=37?t-37:t,t>=37);
 else{
  const b=kind==='opener'||kind==='duel'||kind==='skills'||kind==='cup'?6:ad?t-4:t,light=.125+.875*ease(b/1.8);
  sky.intensity=1.45*light;key.intensity=2.25*light;rim.intensity=2.7*light;
  lamps.forEach(([lamp,s],i)=>{lamp.visible=s.visible=b>(i%6)*.16});
  flags.forEach((f,i)=>f.rotation.z=sin(i+t*(t>27?9:4))*.45);
  const goalAngle=ad&&t>=26.73&&t<28.72;
  crowd.material.color.setScalar(goalAngle?.19:1);
  net.material.opacity=goalAngle?.44:.63;
  crowd.position.y=(t>27?.21:.06)*sin(8*t);
  crowd.scale.set(1,1,1);crowd.material.size=1.3;
  for(const batch of batches)batch.count=0;
  shadows.forEach(m=>m.visible=false);ball.visible=true;ripple(-1);
  if(kind==='opener'){
   const r=t/4;
   player(0,0,0,0,'sole',t, .12+.69*ease(r));
   kick(.41,.123,.14+.34*sin(tau*(.12+.69*ease(r))),-3*r);
   for(let i=1;i<10;i++)player(i+11,-6+i*1.65,-11-i%4,1.4,'run',t*6+i);
   cam([1.35-.64*r,.22+.14*r,1.84],[.06,.39,.06],38-6*r,-.04+.065*r);
  }else if(kind==='duel')duel(t);else if(kind==='skills')showcase(t);
  else if(kind==='replay')replay(t);
  else if(kind==='cup'){
   const q=ease((t-.65)/1.1);
   ball.visible=false;
   player(0,0,0,PI/2,'lift',t,1.41*q-.22+.035*sin(t*5));
   for(let i=1;i<11;i++){
    const sign=i%2?-1:1,n=Math.ceil(i/2);
    player(i,sign*(.8*n),-.22*n,PI/2+sign*.24,t>.8?'cheer':'idle',6*t+i);
   }
   cam([1.3-.5*t,1.16+.16*t,4.9+.33*t],[0,1.33+.17*q,0],32);
  }else if(kind==="intro"&&t>=15)attack(t-15);else if(!ad)walkout(t);
  else if(t<10){
   walkout(0);
   const flight=ease(b/6);
   cam([-55+35*flight,31-24*flight,28-26*flight],[12,11-11*flight,0],68-24*flight,-.042*(1-flight))
  }else rush(t);
  for(const batch of batches){batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true}
  R.render(S,C);ctx.drawImage(R.domElement,0,0,1280,720);
  const vignette=ctx.createRadialGradient(640,350,180,640,350,760);
  vignette.addColorStop(0,'#00152900');vignette.addColorStop(1,'#0109179c');ctx.fillStyle=vignette;ctx.fillRect(0,0,1280,720);
  if(kind==='opener'){
   const shade=ctx.createLinearGradient(0,0,850,0);
   shade.addColorStop(0,'#020b1af5');shade.addColorStop(.6,'#02132bab');shade.addColorStop(1,'#03152700');
   ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720);
   ctx.save();ctx.textAlign='left';ctx.fillStyle='#c1ff4a';
   ctx.fillRect(74,201,65,6);
   ctx.font='bold 26px DejaVu Sans';ctx.fillText('O FOOTBALL',74,253);
   ctx.globalAlpha=ease(t*2.8);
   ctx.fillStyle='#f4f8ff';ctx.font='bold italic 69px DejaVu Sans';
   ctx.fillText('UNDER THE',69,345);
   ctx.fillText('FLOODLIGHTS',69,423);
   ctx.restore();
  }
  if(kind==='replay'){
   ctx.fillStyle='#001724ee';ctx.fillRect(50,46,174,44);
   text('REPLAY   /   0.45×',137,75,17,'#c1ff4a');
  }
  if(kind==='skills'){
   const wash=ctx.createLinearGradient(0,0,0,720);
   wash.addColorStop(0,'#0643894a');wash.addColorStop(1,'#03265608');
   ctx.fillStyle=wash;ctx.fillRect(0,0,1280,720);
   ctx.strokeStyle='#d3faff52';ctx.lineWidth=1;
   ctx.beginPath();
   for(let i=0;i<385;i++){
    const x=(i*707.29+1400-t*43)%1400,y=(i*147.87+t*(426+i%7*24))%760;
    ctx.moveTo(x,y);ctx.lineTo(x-2,y+7+i%6);
   }
   ctx.stroke();
  }
  if(ad&&t>=34.02)finale(t-34.02);
  if(kind==="intro"&&t>3&&t<7){ctx.globalAlpha=ease(t-3)*ease(7-t);ctx.drawImage(logo,48,44,130,76);ctx.globalAlpha=1}
  if(ad&&t>=18&&t<33){
   ctx.fillStyle='#04141ef0';ctx.fillRect(54,64,287,58);ctx.fillStyle='#b4ff41';ctx.fillRect(54,64,6,58);
   text('90 + '+Math.floor(1+(t-18)/7)+'′',116,101,23);
   ctx.fillStyle='#204af2';ctx.fillRect(181,79,10,28);ctx.fillStyle='#ef1938';ctx.fillRect(191,79,10,28);
   text(t<27.27?'1 – 1':'2 – 1',253,102,26);ctx.fillStyle='#fff';ctx.fillRect(307,79,17,28)
  }
  if(b<.55){ctx.fillStyle='rgba(0,0,0,'+(1-clamp(b/.55))+')';ctx.fillRect(0,0,1280,720)}
 }
 if(t>39.72){ctx.fillStyle='rgba(0,0,0,'+clamp((t-39.72)/.28)+')';ctx.fillRect(0,0,1280,720)}
}
window.take=(kind,t)=>{paint(kind,t);return out.toDataURL('image/jpeg',.95).split(',')[1]};

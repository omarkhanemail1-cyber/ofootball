// Original off-line match film. World units are metres. All poses depend on the film clock.
import * as T from '../../assets/vendor/three/build/three.module.min.js';
const W=+(new URLSearchParams(location.search).get('w')||1280),H=W*9/16;
const out=document.querySelector('canvas');out.width=W;out.height=H;
const ctx=out.getContext('2d'),R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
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
  const d=Math.hypot(p.getX(i)-2.74,p.getY(i)-.22);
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
 for(const [y,x,z,w,h,col] of [[15,91,63,11,1.3,j%3?0x125678:0xc1f94e],[30,102,74,13,2,0x19304e],[.7,72,42,8,1.28,j%4?0x091f36:0x99ed56]]){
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
 const run=pose==='run',walk=pose==='walk',cheer=pose==='cheer',slide=pose==='slide',dive=pose==='dive',shoot=pose==='shoot';
 const stride=sin(phase),speed=run?1:walk?.45:0;
 const lift=cheer?.29*max(0,sin(phase)):0;
 const ground=slide?.22:dive?.88+.27*sin(k*PI)-.57*k*k:keeper?.71:.934;
 const hip=ground+lift+speed*.045*(-cos(phase*2));
 const lean=slide?-.96:keeper?.3:run?.25:walk?.08:shoot?.22:.015;
 root.position.set(x,hip,z);root.rotation.set(dive?-k*1.47:0,-yaw,0,'YXZ');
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
  const angle=slide?1.41+(s===1?-.75:0):keeper&&!dive?.87:shoot&&s===1?-.47+1.69*k:speed*(sw*.77+.25)+.13;
  const bend=slide?s===1?.8:0:keeper&&!dive?1.53:shoot&&s===1?1.23*(1-k):.22+speed*1.33*max(0,-cos(phase)*s);
  const knee=a.clone().add(V(.431*sin(angle),-.431*cos(angle),s*(keeper?.2:.025)));
  const ankle=knee.clone().add(V(.441*sin(angle-bend),-.441*cos(angle-bend),s*(keeper?.096:.037)));
  if(!dive&&!cheer)ankle.y=max(-hip+.07,ankle.y);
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
  if(pose==='lift'){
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
 if(closing)text('F E E L   E V E R Y   M O M E N T .',640,548,22,'#c1ff4a');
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
  player(i,side*(n===0?(i===0?.41:9.7):n===1?49:7+(n%3)*11),n<2?0:(n%2?-1:1)*(5+n*1.6),side===-1?0:PI)
 }
}
function rush(t){
 const q=t-10;
 if(t<12){
  const x=q*2.45;
  player(0,x,0,0,'run',q*9);
  kick(x+.43+.14*sin(q*9),.12+.075*abs(sin(q*9)),.17*cos(q*5),q*21);
  cam([x+.84,.2+q*.12,1.61],[x+.32,.27,0],33,-.045);
 }else if(t<15.8){
  const u=t-12,x=5+u*5.1,z=-2.7*ease((u-1)/1.3);
  player(0,x,z,-.21,'run',u*11);
  player(13,x-.86,1.05+z*.6,0,'run',u*11+1);
  player(12,20,0,PI,'slide',u);
  kick(x+.64+.21*sin(u*11),.12+.11*abs(sin(u*8)),z+.34*sin(u*6),u*38);
  spread(t,x);cam(u<1.54?[x+5,1.34,3.2]:[x+2.8,2.9,6.2],[x+.27,.83,z],u<1.54?28:30,.035)
 }else if(t<17){
  const u=t-15.8,x=25+u*3;
  player(0,x,-3*ease(u),-.4,'run',u*12);
  player(12,28-u*2,1.9-u*2,-2.25,'slide',u);
  kick(x+.6,.125+.3*sin(PI*clamp(u)),.04-3*ease(u),u*30);
  cam([26+u*2,.43,4-u],[x,.56,-.7],32,-.047)
 }else if(t<18){
  player(11,51,1.2-(t-17)*1.34,PI,'idle',t);
  cam([46.8,1.44,1],[51,1.12,.66],24)
 }else if(t<26){
  const u=t-18,x=12+3.94*u,z=8-1.32*u;
  spread(t,x);
  player(0,x,z,-.28,'run',u*10);
  const px=18+min(4,u)*2.6;
  player(1,px,13,-.96,u<4?'run':'idle',u*10+2);
  player(12,x+5.5-u*.84,z-1.64,.07,'run',u*10+.6);
  player(11,51,.6,PI);
  const p=clamp((u-3.8)/1.9);
  kick((px+.46)*(1-p)+(x+.68)*p,.119+.86*sin(PI*p)+.07*abs(sin(u*11)),12.7*(1-p)+z*p,u*31);
  if(u<3.8)cam([17+u*2,13-u,30-u],[x,0,7],42);
  else if(u<5.76)cam([x-5.6,2.4,11],[x,.6,12-5.7*(u-3.8)],36);
  else cam([x+4.44,1.04,1.74],[x,.86,z],27,-.052)
 }else if(t<28.72){
  const u=t-26,s=clamp((u-.41)/1.02);
  const x=43.52+.59*ease(u/.33),d=ease((u-.59)/.81);
  player(0,x,-2.57,.34,'shoot',u,ease(u/.61));
  player(12,41+u*.86,-3.9,0,'run',u*9);
  player(11,51.3,1.14*d,PI,'dive',t,d);
  const bx=44.73+9.63*s-.97*clamp(u-1.43),bz=-2.33+5.07*s;
  kick(bx,.115+1.24*s+1.16*sin(PI*s)-1.24*ease((u-1.43)/.68),bz,u*28);
  ripple(u-1.43);
  if(u<.54)cam([44.8,.41,-.3],[44.35,.48,-2.34],39);
  else if(u<1.27)cam([45+3*u,1.92,-5],[bx,1.23,bz],48);
  else cam([49.4,1.1,6.04],[53,1,2.1],48-(u-1.27)*6,.035)
 }else if(t<34.02){
  const u=t-28.72,a=.29+u*.34;
  player(0,44,9,.9,'cheer',u*6.1);
  for(let i=1;i<7;i++){
   const phi=1.78+i*.83,dist=1+(1-ease(u/(1.55+i*.41)))*(4+i);
   player(i,44+dist*cos(phi),9+dist*sin(phi),phi+PI,dist<1.5?'cheer':'run',u*(dist<1.5?6:10)+i)
  }
  const r=t>33?2.85:4.1+.48*sin(u);
  cam([44+r*cos(a),1.56+.16*sin(u),9+r*sin(a)],[44,1.37,9],t>33?29:38,.024*sin(5*u))
 }else if(t<34.8)cam([8,5,36],[2,9,56],38);
 else if(t<35.43)cam([8,1,4],[12+(t-35)*13,28,60],26,-.21);
 else if(t<36.18){player(0,0,0,0,'shoot',0,ease((t-35.43)*1.5));kick(.61,.12,.11,t*6);cam([1.06,.14,1.22],[.48,.17,0],28)}
 else{spread(t,23);player(0,23,0,0,'run',t*11);kick(23.7,.14,0,t*27);cam([27,23,25],[26,0,0],51)}
}
function paint(kind,t){
 const ad=kind==='ad',brandShot=ad&&(t<4||t>=37);
 ctx.setTransform(W/1280,0,0,W/1280,0,0);
 if(brandShot)brand(t>=37?t-37:t,t>=37);
 else{
  const b=ad?t-4:t,light=.125+.875*ease(b/1.8);
  sky.intensity=1.45*light;key.intensity=2.25*light;rim.intensity=2.7*light;
  lamps.forEach(([lamp,s],i)=>{lamp.visible=s.visible=b>(i%6)*.16});
  flags.forEach((f,i)=>f.rotation.z=sin(i+t*(t>27?9:4))*.45);
  const goalAngle=ad&&t>=26.54&&t<28.72;
  crowd.material.color.setScalar(goalAngle?.095:1);
  net.material.opacity=goalAngle?.44:.63;
  crowd.position.y=(t>27?.21:.06)*sin(8*t);
  for(const batch of batches)batch.count=0;
  shadows.forEach(m=>m.visible=false);ball.visible=true;ripple(-1);
  if(kind==='cup'){
   const q=ease((t-.65)/1.1);
   ball.visible=false;
   player(0,0,0,PI/2,'lift',t,1.41*q-.22+.035*sin(t*5));
   for(let i=1;i<11;i++){
    const sign=i%2?-1:1,n=Math.ceil(i/2);
    player(i,sign*(.8*n),-.22*n,PI/2+sign*.24,t>.8?'cheer':'idle',6*t+i);
   }
   cam([1.3-.5*t,1.16+.16*t,4.9+.33*t],[0,1.33+.17*q,0],32);
  }else if(!ad)walkout(t);
  else if(t<10){
   walkout(0);cam([-49+5*b,26-2.83*b,23-3*b],[14,5.3-b*.83,0],65-b*3.1,-.034)
  }else rush(t);
  for(const batch of batches){batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true}
  R.render(S,C);ctx.drawImage(R.domElement,0,0,1280,720);
  const vignette=ctx.createRadialGradient(640,350,180,640,350,760);
  vignette.addColorStop(0,'#00152900');vignette.addColorStop(1,'#0109179c');ctx.fillStyle=vignette;ctx.fillRect(0,0,1280,720);
  if(kind==="intro"&&t>3&&t<7){ctx.globalAlpha=ease(t-3)*ease(7-t);ctx.drawImage(logo,48,44,130,76);ctx.globalAlpha=1}
  if(ad&&t>=18&&t<33){
   ctx.fillStyle='#04141ef0';ctx.fillRect(54,64,287,58);ctx.fillStyle='#b4ff41';ctx.fillRect(54,64,6,58);
   text('90 + '+Math.floor(1+(t-18)/7)+'′',116,101,23);
   ctx.fillStyle='#204af2';ctx.fillRect(181,79,10,28);ctx.fillStyle='#ef1938';ctx.fillRect(191,79,10,28);
   text(t<27.27?'1 – 1':'2 – 1',253,102,26);ctx.fillStyle='#fff';ctx.fillRect(307,79,17,28)
  }
  if(b<.55){ctx.fillStyle='rgba(0,0,0,'+(1-clamp(b/.55))+')';ctx.fillRect(0,0,1280,720)}
 }
 if(ad&&t>39.72){ctx.fillStyle='rgba(0,0,0,'+clamp((t-39.72)/.28)+')';ctx.fillRect(0,0,1280,720)}
}
window.take=(kind,t)=>{paint(kind,t);return out.toDataURL('image/jpeg',.95).split(',')[1]};

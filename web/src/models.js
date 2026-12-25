// Karakterler, yiyecekler, fırınlar ve iskele
import {THREE,Kit,M,T,rnd,rr,decal,text,RoundedBoxGeometry,sg} from './gfx.js'
const PI=Math.PI
const lathe=(pts,seg=22)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),sg(seg,8))
const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,sg(5,2),sg(12,6))
const one=(kit,mat=M.skin)=>{const m=new THREE.Mesh(kit.geo(),mat);m.castShadow=m.receiveShadow=true;return m}

// ---- İnsanlar: gerçekçi oranlı, eklemli figürler ----
export function human(o){
  const k=new Kit(),S='skin',torso=[[0,.8],[.2,.8],[.235,.9],[.215,1.03],[.25,1.2],[.235,1.32],[.15,1.4],[.085,1.43]]
  k.add(S,lathe(torso),o.top,0,0,0,{s:[1,1,.74]})
  k.cyl(S,o.bottom,.205,.215,.16,0,.83,0,{s:[1,1,.78]})
  k.cyl(S,o.skin,.075,.085,.14,0,1.44,0)
  const hy=1.68
  k.ball(S,o.skin,.235,0,hy,0,{s:[.95,1.1,1],seg:26,seg2:20})
  k.ball(S,o.skin,.13,0,hy-.13,.07,{s:[1.15,.8,1]})
  for(const i of [-1,1]){
    k.ball(S,o.skin,.05,i*.225,hy-.02,0,{s:[.5,1.1,.9],seg:10})
    k.ball(S,'#ffffff',.044,i*.085,hy+.03,.198,{s:[1,1.2,.6],seg:12})
    k.ball(S,'#2a1a12',.026,i*.083,hy+.028,.224,{s:[1,1.15,.5],seg:10})
    k.ball(S,'#ffffff',.008,i*.083+.01,hy+.042,.238,{seg:6})
    k.box(S,o.hair,.085,.02,.03,i*.085,hy+.105,.212,{r:.01,rz:-i*.12,seg:1})
    k.ball(S,o.blush||'#e58a74',.035,i*.14,hy-.055,.172,{s:[1,.6,.4],seg:10})}
  k.ball(S,o.skin,.034,0,hy-.03,.235,{s:[.9,1,1],seg:10})
  k.tor(S,'#a33d35',.05,.011,0,hy-.085,.203,{arc:PI,rz:PI,seg:12,seg2:6,s:[1,.7,1]})
  if(o.chef){
    // Çift düğmeli şef ceketi, önlük, fular, şapka, bıyık
    k.add(S,lathe([[.235,.62],[.262,.8],[.258,.92],[.232,1.04],[.25,1.13]],22),o.apron,0,0,.004,{s:[1,1,.78]})
    k.box(S,o.apron,.27,.22,.03,0,1.2,.178,{r:.015,rx:-.05})
    k.box(S,'#ffffff',.18,.1,.02,0,.98,.2,{r:.02})
    for(const i of [-1,1])for(const y of [1.17,1.27])k.ball(S,'#c9973f',.015,i*.06,y,.205,{seg:8})
    k.tor(S,o.scarf,.105,.034,0,1.425,0,{rx:PI/2,s:[1,1,.9]});k.box(S,o.scarf,.07,.1,.03,0,1.37,.14,{r:.015,rz:.3})
    k.cyl(S,'#ffffff',.232,.225,.13,0,hy+.21,-.01)
    k.cyl(S,'#dfe6ee',.236,.236,.025,0,hy+.155,-.01)
    for(let i=0;i<7;i++){const a=i/7*6.283;k.ball(S,'#fbfcff',.125,Math.cos(a)*.15,hy+.37,Math.sin(a)*.15-.01,{seg:12})}
    k.ball(S,'#ffffff',.17,0,hy+.42,-.01,{s:[1,.8,1]})
    k.add(S,new THREE.SphereGeometry(.245,20,10,0,6.283,PI*.36,PI*.3),o.hair,0,hy,-.018,{rx:-.25})
    if(o.stache)for(const i of [-1,1])k.ball(S,o.hair,.048,i*.045,hy-.062,.226,{s:[1.35,.55,.6],rz:-i*.25,seg:10})
  }else{
    k.add(S,new THREE.SphereGeometry(.255,24,14,0,6.283,0,PI*.52),o.hair,0,hy+.02,-.022,{rx:-.42,s:[1,1.08,1]})
    if(o.style===1){k.ball(S,o.hair,.21,0,hy-.12,-.12,{s:[1.15,1.5,.7]});}
    if(o.style===2)k.ball(S,o.hair,.12,0,hy+.27,-.12)
    if(o.style===3){k.add(S,new THREE.SphereGeometry(.268,22,10,0,6.283,0,PI*.46),o.hat,0,hy+.045,0,{rx:-.1});k.cyl(S,o.hat,.19,.19,.02,0,hy+.075,.18,{rx:.15,s:[1,1,.9]})}
    if(o.style===4){k.cyl(S,o.hat,.4,.42,.025,0,hy+.13,-.02,{seg:28});k.cyl(S,o.hat,.2,.25,.17,0,hy+.21,-.02);k.cyl(S,'#b8453e',.247,.253,.05,0,hy+.155,-.02)}
    if(o.style===5)for(let i=0;i<14;i++){const a=i*2.4,y=1-i/14*1.1,r=Math.sqrt(Math.max(0,1-y*y));k.ball(S,o.hair,.105,Math.cos(a)*r*.2,hy+.05+y*.2,Math.sin(a)*r*.2-.05,{seg:9,seg2:7})}
    k.box(S,o.trim,.02,.4,.02,0,1.12,.183,{r:.008,rx:-.03,seg:1})
    k.tor(S,o.trim,.1,.02,0,1.41,.005,{rx:PI/2+.12,seg2:6,seg:18})
  }
  if(o.vip){k.cyl(S,'#ffc93c',.2,.17,.1,0,hy+.32,-.03);for(let i=0;i<6;i++){const a=i/6*6.283;k.cyl(S,'#ffc93c',0,.05,.13,Math.cos(a)*.17,hy+.42,Math.sin(a)*.17-.03,{seg:6});k.ball(S,'#ef4260',.026,Math.cos(a)*.17,hy+.5,Math.sin(a)*.17-.03,{seg:6})}}
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);body.add(one(k));const J={body}
  for(const i of [-1,1]){
    const n=i<0?'L':'R'
    const a=new THREE.Group();a.position.set(i*.27,1.33,0);a.rotation.z=i*.12;body.add(a)
    a.add(one(new Kit().add(S,cap(.068,.2),o.top,0,-.14,0).ball(S,o.top,.085,0,0,0)))
    const e=new THREE.Group();e.position.y=-.28;a.add(e)
    const fk=new Kit().add(S,cap(.056,.17),o.chef?o.top:o.skin,0,-.11,0);if(o.chef)fk.cyl(S,'#eef1f6',.066,.066,.04,0,-.19,0)
    fk.ball(S,o.skin,.065,0,-.27,0,{s:[.8,1.1,1]});e.add(one(fk));J['arm'+n]=a;J['el'+n]=e
    const l=new THREE.Group();l.position.set(i*.105,.8,0);g.add(l)
    l.add(one(new Kit().add(S,cap(.095,.24),o.bottom,0,-.18,0)))
    const q=new THREE.Group();q.position.y=-.37;l.add(q)
    q.add(one(new Kit().add(S,cap(.078,.22),o.bottom,0,-.16,0).box(S,o.shoe,.15,.1,.27,0,-.37,.045,{r:.045}).box(S,'#f4f1ea',.155,.03,.275,0,-.413,.045,{r:.012,seg:1})));J['leg'+n]=l;J['kn'+n]=q}
  g.userData={J,ph:rnd()*6,carry:0,mv:0};return g}
export function bind(g){ // klonlanan figürün eklemlerini yeniden bağlar
  const src=g.children,body=src[0],J={body},A=body.children;J.armL=A[1];J.armR=A[2];J.elL=A[1].children[1];J.elR=A[2].children[1];J.legL=src[1];J.legR=src[2];J.knL=src[1].children[1];J.knR=src[2].children[1]
  g.userData={J,ph:rnd()*6,carry:0,mv:0};return g}
export function animate(g,dt,speed,carry,time){
  const u=g.userData,J=u.J;u.mv+=(Math.min(1,speed/2.5)-u.mv)*Math.min(1,dt*12);u.carry+=((carry?1:0)-u.carry)*Math.min(1,dt*10)
  u.ph+=dt*(2+speed*2.05);const s=Math.sin(u.ph),c=Math.cos(u.ph),m=u.mv,k=u.carry
  J.legL.rotation.x=-s*.72*m;J.legR.rotation.x=s*.72*m
  J.knL.rotation.x=Math.max(0,c)*1.05*m;J.knR.rotation.x=Math.max(0,-c)*1.05*m
  const w=s*.75*m*(1-k),id=Math.sin(time*2+u.ph*.01)*.03
  J.armL.rotation.x=w-k*.62+id;J.armR.rotation.x=-w-k*.62-id
  J.elL.rotation.x=J.elR.rotation.x=-(.18+.55*m)*(1-k)-1.0*k
  J.body.position.y=Math.abs(c)*.05*m+Math.sin(time*2.2+u.ph*.02)*.006;J.body.rotation.x=.09*m-.05*k;J.body.rotation.y=s*.09*m*(1-k)}
const skins=['#f2c4a0','#dfa57c','#b97a51','#8a5637','#f6d2b5'],hairs=['#2b1b14','#5b3420','#a8662e','#d9a857','#8d8a88','#1c1c22']
const outfits=[['#3f7cac','#2f3e56'],['#d9594c','#3b3f4c'],['#4b9b7c','#6b5644'],['#e3a13c','#2f4858'],['#8c6bb1','#3d3a50'],['#f0ebe0','#4a6582'],['#2f8f9d','#c9b38c'],['#c65a83','#40434f'],['#6d8b3c','#4f4438'],['#e5784a','#33475b']]
export const guests=outfits.map((c,i)=>human({skin:skins[i*3%5],hair:hairs[i*5%6],top:c[0],bottom:c[1],trim:'#ffffff',shoe:i%2?'#3a2c26':'#d8d2c6',style:[0,1,3,2,5,4,0,1,3,5][i],hat:['#c8463f','#2d4a6b','#e8cf9a'][i%3]}))
export const vips=guests.slice(0,3).map((_,i)=>human({skin:skins[i],hair:hairs[i],top:['#4a2e83','#8d1f3f','#17324f'][i],bottom:'#22222c',trim:'#ffc93c',shoe:'#1a1a1f',style:i%2,vip:true}))
export const chef=()=>human({chef:true,stache:true,skin:'#f0bd97',hair:'#4a2a1a',top:'#ffffff',bottom:'#3a4356',apron:'#c8402f',scarf:'#c8402f',shoe:'#2a2422'})
export const helper=(i=0)=>human({chef:true,skin:skins[(i+1)%5],hair:hairs[i%6],top:'#f7f9fc',bottom:'#39424f',apron:['#1f7f86','#d98a1f','#4f7d3a','#8c5ab0','#b8433a','#33557f','#c26a8a','#5b5148'][i],scarf:['#f2b134','#1f7f86','#c8402f','#f2b134'][i%4],shoe:'#2a2422'})
export const cashier=()=>human({chef:true,skin:'#f3c9a8',hair:'#8d8a88',top:'#f7f0e4',bottom:'#4b3a3a',apron:'#6b4a8c',scarf:'#6b4a8c',shoe:'#2a2422'})

// ---- Yiyecekler ----
const recipes=[['#c67a2c','#8f4a15','#2a120a'],['#532813','#35180c','#f1dcb8'],['#dd7681','#b54a58','#fff3ea'],['#8fae55','#5f8034','#4a2414'],['#f7c53f','#d9930f','#fff1b8']]
export function cookieGeo(r){
  const [a,b,chip]=recipes[r],g=new THREE.SphereGeometry(.42,sg(30),sg(12)),p=g.attributes.position,c=new Float32Array(p.count*3),A=new THREE.Color(a),B=new THREE.Color(b),q=new THREE.Color()
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),an=Math.atan2(z,x),rad=Math.hypot(x,z)/.42,e=1+.02*Math.sin(an*5+1)+.016*Math.sin(an*9+2)
    let h=y>0?Math.pow(Math.max(0,1-rad*rad),.42)*.1+.018*Math.sin(x*21+1)*Math.cos(z*19)*(1-rad):-.045*(rad<.94?1:.4)
    p.setXYZ(i,x*e,h,z*e);q.copy(A).lerp(B,Math.min(1,Math.pow(rad,3.2)+(y<0?.6:0)));q.offsetHSL(0,0,(Math.sin(x*33)*Math.cos(z*29))*.022);c.set([q.r,q.g,q.b],i*3)}
  g.computeVertexNormals()
  const k=new Kit().add('food',g,'#fff');k.b.food[0].setAttribute('color',new THREE.BufferAttribute((()=>{const ix=g.index.array,o=new Float32Array(ix.length*3);for(let i=0;i<ix.length;i++)o.set(c.subarray(ix[i]*3,ix[i]*3+3),i*3);return o})(),3))
  for(const [x,z,s] of [[0,.02,1],[.2,.1,.9],[-.19,.13,1],[.08,-.22,.95],[-.16,-.16,.85],[.27,-.12,.7],[-.3,-.02,.7],[.04,.28,.8]])k.ball('food',chip,.056*s,x,.088-.1*(x*x+z*z)*2.6,z,{s:[1,.62,1],seg:8,seg2:5,ry:x*9})
  return k.geo()}
export const goldGeo=()=>cookieGeo(4)
export function donutGeo(){
  const k=new Kit(),t=(r,c,y,s)=>k.tor('icing',c,.25,r,0,y,0,{rx:PI/2,seg:26,seg2:12,s})
  t(.15,'#d28d45',.03,[1,1,.72]);const g=new THREE.TorusGeometry(.25,.158,sg(12),sg(30)),p=g.attributes.position
  for(let i=0;i<p.count;i++){const z=p.getZ(i),a=Math.atan2(p.getY(i),p.getX(i));if(z<.0+.03*Math.sin(a*7))p.setZ(i,.0+.03*Math.sin(a*7))}
  g.computeVertexNormals();k.add('icing',g,'#f07aa0',0,.034,0,{rx:-PI/2,s:[1,1,.76]})
  const cs=['#fff6d8','#59c9d8','#ffd24a','#8b63d6','#ffffff'];for(let i=0;i<22;i++){const a=i*2.399,r=.25+Math.sin(i*5.1)*.075,h=Math.sqrt(Math.max(0,.158**2-(r-.25)**2))*.76+.034;k.box('icing',cs[i%5],.055,.016,.016,Math.cos(a)*r,h+.004,Math.sin(a)*r,{ry:i*1.7,r:.006,seg:1})}
  return k.geo()}

// ---- Fırın + tepsi ----
export function oven(cx,name,enamel){
  const k=new Kit(),br='#c9a25a'
  k.box('gloss',enamel,8.4,3.3,2.9,cx,1.65,-8.1,{r:.22,seg:5})
  k.box('metal','#d8dce2',8.55,.22,3.05,cx,3.34,-8.1,{r:.08}).box('metal','#3b3f46',8.5,.25,3,cx,.12,-8.1,{r:.06})
  k.box('gloss','#f3ead9',8.1,.72,.16,cx,2.75,-6.62,{r:.08})
  for(const i of [-3.4,-2.7,-2,2,2.7]){k.cyl('metal','#e7e9ec',.2,.23,.16,cx+i,2.75,-6.48,{rx:PI/2});k.box('metal','#c0392b',.045,.17,.04,cx+i,2.81,-6.39,{r:.01,rz:i,seg:1})}
  k.box('gloss','#15181d',2.5,.5,.06,cx,2.75,-6.53,{r:.05})
  // ağız
  k.box('metal',br,7.7,1.85,.12,cx,1.32,-6.62,{r:.12}).box('matte','#1b0f0a',7.3,1.5,.1,cx,1.3,-6.57,{r:.08})
  for(let i=0;i<9;i++){k.cyl('fire',i%2?'#ff7a1f':'#ffb03a',.045,.045,.55,cx-3.2+i*.8,1.72,-6.5,{rz:PI/2,seg:8})}
  k.cyl('metal',br,.055,.055,7.4,cx,2.3,-6.35,{rz:PI/2});for(const i of [-3.5,3.5])k.box('metal',br,.1,.12,.3,cx+i,2.3,-6.47,{r:.03})
  // tuğla baca
  k.box('brick','#ffffff',1.7,2.2,1.5,cx-2.7,4.4,-8.5,{r:.04}).box('matte','#d9cbb8',2,.22,1.8,cx-2.7,5.55,-8.5,{r:.06}).cyl('metal','#8f5b3c',.32,.32,.7,cx-2.7,5.9,-8.5)
  // tepsi
  k.box('pan','#4a4f58',7.5,.16,5.7,cx,.12,-3.55,{r:.075}).box('pan','#5a606b',7.05,.05,5.25,cx,.2,-3.55,{r:.02})
  for(const [w,d,x,z] of [[7.6,.16,0,-.72],[.16,5.8,-3.75,-3.6],[.16,5.8,3.75,-3.6]])k.box('pan','#6a707b',w,.26,d,cx+x,.2,z,{r:.075})
  for(let i=0;i<35;i++){const [x,z]=slotAt(i);k.cyl('pan','#33373e',.45,.45,.02,cx+x,.225,z,{seg:26})}
  const g=k.build()
  const sign=decal(4.6,1.05,(c,w,h,a)=>{c.fillStyle='#5b3017';c.beginPath();c.roundRect(0,0,w,h,.16);c.fill();c.fillStyle='#fff3dc';c.beginPath();c.roundRect(.08,.08,w-.16,h-.16,.11);c.fill();const n=a||name;if(n)text(c,n,w/2,h/2+.04,n.length>9?.42:.5,'#7a2f1b')},{px:220});g.userData.sign=sign
  sign.rotation.x=-.75;sign.position.set(cx+.6,3.95,-7.2);sign.material.depthWrite=true;g.add(sign)
  const sk=new Kit().box('wood','#8a5a36',4.75,1.2,.1,0,0,0,{r:.05}).build();sk.rotation.x=-.75;sk.position.set(cx+.6,3.9,-7.255);g.add(sk)
  return g}
export const slotAt=i=>[-3+(i%7),-5.45+Math.floor(i/7)*.98]

// ---- Mekân ----
const ao=(g,x,z,w,d,a=.55)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.65,d*1.65),new THREE.MeshBasicMaterial({map:T.ao,transparent:true,opacity:a,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-PI/2;m.position.set(x,.012,z);g.add(m)}
export function deck(k,x0,x1,z0,z1){
  const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2
  k.box('tile','#ffffff',w,.3,d,x,-.15,z,{r:.05}).box('wood','#b98a5e',w+.36,.5,d+.36,x,-.42,z,{r:.1})
  for(let a=x0+.6;a<x1;a+=2.6)for(const b of [z0+.1,z1-.1])k.cyl('wood','#7d5637',.2,.23,2.2,a,-1.3,b,{seg:12})}
function lamp(k,x,z){k.cyl('metal','#23333a',.16,.2,.2,x,.1,z,{seg:14}).cyl('metal','#2b3f47',.05,.07,3,x,1.6,z,{seg:12}).cyl('metal','#23333a',.02,.26,.2,x,3.5,z,{seg:14});k.add('lamp',new THREE.SphereGeometry(.17,16,12),'#fff',x,3.26,z)}
function plant(k,x,z,s=1,pot='#c56a43'){
  k.cyl('matte',pot,.32*s,.23*s,.52*s,x,.26*s,z).tor('matte',pot,.32*s,.045*s,x,.52*s,z,{rx:PI/2}).cyl('matte','#4a2f1e',.29*s,.29*s,.03,x,.51*s,z)
  for(let i=0;i<16;i++){const a=i*2.4,t=.35+(i%5)*.17,l=.55*s;k.add('matte',new THREE.SphereGeometry(.5,8,6),['#3f8f4f','#5bab58','#2f7547'][i%3],x+Math.cos(a)*t*.5*s,(.72+.3*Math.cos(t))*s,z+Math.sin(a)*t*.5*s,{s:[.13*s,l*1.25,.05*s],ry:-a+PI/2,rx:t*1.0})}}
function bollard(k,x,z){k.cyl('metal','#3d4850',.16,.2,.5,x,.25,z,{seg:16}).cyl('metal','#4d5a63',.25,.25,.1,x,.52,z,{seg:18}).tor('matte','#d8c39a',.21,.045,x,.2,z,{rx:PI/2,seg:16})}
export function boat(c1,c2,sail){
  const k=new Kit(),sh=new THREE.SphereGeometry(1,24,14,0,6.283,PI/2,PI/2);k.add('gloss',sh,c1,0,.35,0,{s:[.85,.8,2.1]});k.tor('gloss',c2,1,.05,0,.36,0,{rx:PI/2,s:[.85,2.1,1],seg:40})
  k.add('wood',new THREE.CircleGeometry(.97,28),'#d9a66c',0,.3,0,{rx:-PI/2,s:[.85,2.1,1]});for(const z of [-.7,.5])k.box('wood','#a26b3f',1.4,.08,.35,0,.42,z,{r:.03})
  if(sail){k.cyl('wood','#8a5a36',.05,.06,3.6,0,2.1,-.2,{seg:10});const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(1.25,.7,1.7,.1);s.quadraticCurveTo(.8,1.8,0,3);const gg=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false});k.add('matte','#fff'&&gg,sail,.02,.75,-.2,{ry:-PI/2*.9})}
  return k.build()}
export function mainDock(){
  const k=new Kit(),g=new THREE.Group()
  deck(k,-6.4,6.4,-9.9,6.6)
  // müşteri iskelesi
  k.box('wood','#e2b888',3.9,.26,24,1.65,-.16,18.5,{r:.05});for(let z=8;z<31;z+=3.2)for(const x of [-.35,3.65]){k.cyl('wood','#8b6040',.17,.19,3,x,-.4,z,{seg:12}).cyl('metal',"#c9a25a",.2,.2,.07,x,1.12,z,{seg:14})}
  for(let z=8;z<27.5;z+=3.2)for(const x of [-.35,3.65])for(let i=0;i<6;i++){const a=i/5.001,b=(i+1)/5.001,f=q=>.95-.34*Math.sin(q*PI)*1;if(i>4)break;const dy=f(b)-f(a),dz=.64;k.cyl('matte','#d9b98a',.035,.035,Math.hypot(dy,dz)+.02,x,(f(a)+f(b))/2,z+(i+.5)*dz,{rx:PI/2-Math.atan2(dy,dz),seg:8})}
  // vitrin
  k.box('wood','#a9693f',5.7,.95,2.35,-3.2,.475,5.35,{r:.08}).box('gloss','#fbf6ec',5.9,.14,2.55,-3.2,1.0,5.35,{r:.06})
  for(let i=0;i<8;i++)k.box('gloss',i%2?'#fff7ea':'#c8402f',.7,.5,.06,-5.65+i*.7,.62,6.55,{r:.03})
  for(let j=0;j<4;j++)for(let i=0;i<6;i++)k.cyl('matte','#dcc9a8',.39,.39,.015,-5.45+i*.9,1.075,4.6+j*.5,{seg:22,s:[1,1,.62]})
  // kasa tezgâhı
  k.box('wood','#a9693f',2.1,.95,2.1,.9,.475,5.35,{r:.08}).box('gloss','#fbf6ec',2.25,.14,2.3,.9,1.0,5.35,{r:.06})
  k.box('gloss','#2c3440',.95,.2,.8,.75,1.17,5.2,{r:.06}).box('gloss','#1c222b',.75,.5,.07,.75,1.55,5.05,{r:.05,rx:-.35}).box('fire','#8fe3d0',.63,.38,.02,.75,1.56,5.012,{r:.02,rx:-.35}).box('metal','#cfd4da',.35,.05,.25,1.45,1.1,5.5,{r:.02})
  // un çuvalları ve kasalar
  for(const [x,z,s] of [[-5.5,-7.2,1],[-5.4,-8.1,1.1],[-5.6,-7.6,.95]]){k.ball('matte','#e9dcc3',.42*s,x,(x===-5.6?.95:.4)*s,z,{s:[1,1.05,.85]});k.cyl('matte','#e9dcc3',.16*s,.09*s,.16*s,x,(x===-5.6?1.42:.86)*s,z,{seg:12})}
  k.box('wood','#c08a58',.95,.7,.95,5.55,.36,-8.6,{r:.04}).box('wood','#b27d4d',.85,.6,.85,5.5,1.0,-8.65,{r:.04,ry:.3}).box('wood','#c99562',.8,.6,.8,5.6,.31,-7.55,{r:.04,ry:-.2})
  lamp(k,-6,6.1);lamp(k,5.95,-6.4)
  plant(k,-5.9,.4,.95,'#2f7d86');plant(k,5.85,-.62,.9);plant(k,-5.9,-6.2,1.1)
  bollard(k,-5.95,3.2)
  // can simidi
  k.tor('gloss','#f6f2ea',.36,.11,3.65,.72,8,{seg2:12});for(let i=0;i<4;i++)k.tor('gloss','#d8412f',.36,.115,3.65,.72,8,{arc:.55,rz:i*PI/2+.5,seg:8,seg2:12})
  k.box('glass','#fff',5.6,.6,.05,-3.2,1.36,6.5,{r:.02})
  ao(g,0,-8.1,8.4,3);ao(g,0,-3.55,7.5,5.7,.45);ao(g,-3.2,5.35,5.8,2.4);ao(g,.9,5.35,2.1,2.1);0
  g.add(k.build());return g}
export function leftWing(){const k=new Kit(),g=new THREE.Group();deck(k,-15.9,-6.4,-9.9,4.6);lamp(k,-15.4,4);lamp(k,-15.4,-6.4);plant(k,-15.3,1.6,1.2,'#2f7d86');plant(k,-7,3.9,1);plant(k,-9,4,1);bollard(k,-13,4.1);ao(g,-11.1,-8.1,8.4,3);ao(g,-11.1,-3.55,7.5,5.7,.45);g.add(k.build());return g}
export function rightWing(){
  const k=new Kit(),g=new THREE.Group();deck(k,6.4,14.2,-6,6.6)
  for(const [x,z,c] of [[8.6,-3.6,'#d8553f'],[12,-3.2,'#e9a83a'],[8.8,4.6,'#2f8f9d'],[12.2,3.8,'#d8553f']]){
    k.cyl('metal','#2b3f47',.38,.42,.07,x,.04,z).cyl('metal','#2b3f47',.05,.05,2.9,x,1.45,z,{seg:12}).cyl('wood','#d9a66c',.75,.75,.07,x,.85,z,{seg:30})
    for(let i=0;i<8;i++)k.add('matte',new THREE.ConeGeometry(1.55,.62,4,1,true,i*PI/4,PI/4),i%2?'#fff6e6':c,x,2.95,z)
    k.ball('metal','#c9a25a',.07,x,3.3,z)
    for(const i of [-1,1]){k.cyl('gloss','#f6efe2',.3,.27,.09,x+i*1.05,.5,z,{seg:20}).cyl('metal','#2b3f47',.045,.045,.5,x+i*1.05,.25,z,{seg:10}).cyl('metal','#2b3f47',.2,.22,.04,x+i*1.05,.02,z,{seg:14})}
    k.cyl('gloss','#ffffff',.08,.06,.13,x+.3,.95,z+.2,{seg:14}).cyl('gloss','#ffffff',.17,.13,.03,x-.25,.9,z+.2,{seg:18});ao(g,x,z,1.6,1.6,.4)}
  lamp(k,13.8,-5.6);lamp(k,13.8,6.1);plant(k,13.6,.4,1.2,'#2f7d86');plant(k,7,-5.4,1);g.add(k.build());return g}

// Temizlenecek çöp yığını, çalışan masası, hediye kutusu, hayvanlar
export function trash(){const k=new Kit();for(const [x,z,s,c] of [[-.55,.1,.62,'#2f3d3a'],[.5,.15,.68,'#26332f'],[0,-.4,.8,'#35463f']]){k.ball('gloss',c,s,x,s*.72,z,{s:[1,.88,.95]});k.cyl('gloss',c,.17*s,.09,.2,x,s*1.42,z,{seg:10});k.tor('matte','#c9a25a',.09,.03,x,s*1.36,z,{rx:PI/2,seg:12,seg2:6})}
  for(let i=0;i<22;i++){const q=i*2.4,d=.8+(i%4)*.13;k.box('matte',['#e9dcc3','#b98a5e','#d8d2c6','#8a5a36'][i%4],.16,.05,.11,Math.cos(q)*d,.03,Math.sin(q)*d*.75+.1,{ry:i,rz:.2*(i%3),r:.015,seg:1})}
  return k.build()}
export function desk(){const k=new Kit();k.box('wood','#a9693f',1.7,.85,.8,0,.43,0,{r:.06}).box('gloss','#fbf6ec',1.85,.1,.95,0,.9,0,{r:.04}).box('matte','#2f8a56',.42,.04,.55,-.5,.97,.05,{r:.01,ry:.15}).box('matte','#ffffff',.36,.02,.48,-.5,1,.05,{r:.005,ry:.15,seg:1}).cyl('gloss','#c8402f',.1,.08,.18,.55,1.04,.1,{seg:16}).box('matte','#f2b134',.3,.08,.22,.12,.99,.1,{r:.02})
  k.box('wood','#8a5a36',.1,1.9,.1,-.8,.95,-.6,{r:.02}).box('wood','#8a5a36',.1,1.9,.1,.8,.95,-.6,{r:.02});for(let i=0;i<3;i++){const x=-.5+i*.5;k.cyl('gloss','#ffffff',.13,.13,.12,x,1.72,-.5,{seg:14}).ball('gloss','#ffffff',.17,x,1.86,-.5,{seg:12,s:[1,.75,1]}).box('matte',['#1f7f86','#d98a1f','#c8402f'][i],.34,.6,.06,x,1.28,-.52,{r:.03})}k.box('wood','#8a5a36',1.8,.1,.1,0,1.62,-.6,{r:.02});return k.build()}
export function gift(){const k=new Kit();k.box('gloss','#e0568a',.8,.6,.8,0,.3,0,{r:.05}).box('gloss','#ee7aa6',.9,.17,.9,0,.66,0,{r:.05}).box('gloss','#ffd257',.17,.78,.93,0,.39,0,{r:.02}).box('gloss','#ffd257',.93,.78,.17,0,.39,0,{r:.02});for(const i of [-1,1])k.tor('gloss','#ffc22e',.15,.05,i*.16,.87,0,{rz:i*.5,s:[1.2,.8,1]});return k.build()}
export const petInfo=[['Kedi',1.1,40,'#e39a4a'],['Köpek',1.2,30,'#b88a5a'],['Martı',1.3,20,'#f4f6f8'],['Kaplumbağa',1.5,10,'#5fa362']]
// Eklemli hayvanlar: her bacakta iki eklem, ayrı kafa, kulak, kuyruk ve kanat
export function pet(i){
  const S='skin',c=petInfo[i][3],G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g},put=(g,f)=>{const k=new Kit();f(k);g.add(one(k));return g}
  const root=new THREE.Group(),in_=G(root,0,0,0),J={root:in_,legs:[],ears:[],tail:[],wings:[]};root.scale.setScalar(1.25)
  const eye=(k,y,z,d,r=.036)=>{for(const s of [-1,1])k.ball(S,'#1d1512',r,s*d,y,z,{seg:12}).ball(S,'#fff',r*.34,s*d+.01,y+r*.45,z+r*.8,{seg:6})}
  const scarf=(k,y,z,r)=>k.tor(S,'#c8402f',r,.028,0,y,z,{rx:PI/2-.5,seg:20,seg2:8}).ball(S,'#ffc93c',.026,0,y-.045,z+r*.95,{seg:10})
  if(i<2){
    const dog=i===1,w=dog?'#f3e3cf':'#fff1dd',d=dog?'#8e6238':'#b9702a',body=J.body=G(in_,0,.42,0)
    put(body,k=>{k.add(S,cap(.151,.3),c,0,.005,0,{rx:PI/2}).ball(S,c,.165,0,.02,.15,{s:[1,1.08,1.15],seg:20}).ball(S,c,.15,0,.0,-.02,{s:[1,1,1.3],seg:20}).ball(S,c,.158,0,.0,-.18,{s:[1,1.02,1.05],seg:20}).ball(S,w,.12,0,-.045,.2,{s:[.9,1,1.1],seg:16}).ball(S,w,.11,0,-.06,-.02,{s:[.9,.8,1.7],seg:16}).ball(S,c,.11,0,.12,.24,{s:[.9,1.1,.9],seg:16});if(!dog)for(const z of [-.24,-.12,0,.12])k.tor(S,d,.147,.012,0,.008,z,{s:[1,1,1],arc:PI,seg:18,seg2:6});else k.ball(S,d,.1,.06,.09,-.1,{s:[.9,.6,1.4],seg:14})})
    const h=J.head=G(body,0,.17,.3);put(h,k=>{scarf(k,-.06,-.02,.105);k.ball(S,c,.155,0,.07,.03,{s:[1.02,.95,1],seg:22}).ball(S,w,dog?.085:.075,0,.03,dog?.165:.14,{s:[1,.75,dog?1.25:.8],seg:16}).ball(S,'#3a2420',dog?.03:.02,0,dog?.06:.05,dog?.265:.2,{s:[1.2,.85,.8],seg:12}).tor(S,'#5a332a',.026,.006,-.025,.018,dog?.235:.19,{arc:PI,rz:PI,seg:10,seg2:5}).tor(S,'#5a332a',.026,.006,.025,.018,dog?.235:.19,{arc:PI,rz:PI,seg:10,seg2:5});eye(k,.1,.155,.065);if(!dog){for(const s of [-1,1])for(const q of [-1,1])k.cyl(S,'#ffffff',.003,.003,.13,s*.12,.04+q*.013,.15,{rz:PI/2+s*q*.14,seg:4});for(const q of [-.04,0,.04])k.box(S,d,.014,.05,.012,q,.2,.095,{rx:-.75,r:.005,seg:1})}else k.ball(S,d,.06,.075,.11,.125,{s:[1,1.1,.4],seg:12}).ball(S,'#1d1512',.036,.065,.1,.158,{seg:12}).ball(S,'#fff',.012,.075,.116,.187,{seg:6})})
    if(dog){J.tongue=G(h,0,.0,.215);put(J.tongue,k=>k.ball(S,'#ef7f8d',.032,0,-.025,0,{s:[.8,1.3,.35],seg:12}))}
    for(const s of [-1,1]){const e=G(h,s*(dog?.13:.085),dog?.15:.17,0);put(e,k=>dog?k.ball(S,'#7d5636',.065,s*.02,-.07,0,{s:[.42,1.35,.85],seg:14}):k.cyl(S,c,0,.06,.13,0,.045,0,{seg:14,s:[1,1,.6]}).cyl(S,'#f2a7a0',0,.038,.09,0,.04,.014,{seg:12,s:[1,1,.6]}));e.rotation.z=dog?s*.12:-s*.25;e.userData.z=e.rotation.z;J.ears.push(e)}
    let p=G(body,0,.08,-.32);for(let q=0;q<4;q++){put(p,k=>k.add(S,cap(.036-q*(dog?.004:.001),.075),q===3?w:q%2&&!dog?d:c,0,0,-.045,{rx:PI/2}));J.tail.push(p);p=G(p,0,0,-.09)}
    for(const [x,z] of [[-1,.17],[1,.17],[-1,-.2],[1,-.2]]){const b=z<0,l=G(in_,x*.095,.38,z),k2=G(l,0,-.17,0);put(l,k=>{k.add(S,cap(.05,.1),c,0,-.08,0);if(b)k.ball(S,c,.09,0,-.03,0,{s:[.65,1.2,1],seg:14})});put(k2,k=>k.add(S,cap(.036,.1),c,0,-.07,0).ball(S,w,.05,0,-.172,.02,{s:[.95,.68,1.3],seg:12}));l.userData={y:.38,z,b,x};J.legs.push([l,k2])}
  }
  if(i===2){
    const b=J.body=G(in_,0,.36,0);put(b,k=>k.ball(S,c,.17,0,0,.02,{s:[.95,.95,1.35],seg:22}).ball(S,c,.1,0,.02,-.2,{s:[.8,.5,1.3],seg:14}).box(S,'#3a424b',.11,.02,.13,0,.03,-.3,{r:.009,rx:.12}).box(S,'#ffffff',.1,.022,.05,0,.024,-.35,{r:.009,rx:.12}))
    const h=J.head=G(b,0,.11,.17);put(h,k=>{k.ball(S,c,.08,0,.02,-.02,{s:[1,1.5,1],seg:14}).ball(S,c,.115,0,.14,.02,{s:[.95,1,1.05],seg:20}).cyl(S,'#f0a02b',.012,.036,.15,0,.12,.185,{rx:PI/2,seg:12}).ball(S,'#f0a02b',.02,0,.107,.255,{s:[.8,1.2,.9],seg:10}).ball(S,'#d8412f',.012,0,.098,.235,{seg:8});eye(k,.165,.095,.068,.025);scarf(k,-.0,-.01,.085)})
    for(const s of [-1,1]){const q=G(b,s*.13,.06,.05),r=G(q,s*.2,0,0);put(q,k=>k.ball(S,'#9fb0bd',.115,s*.1,0,-.02,{s:[1.05,.16,.95],seg:16}).ball(S,'#ffffff',.1,s*.1,-.008,-.07,{s:[1,.12,.9],seg:14}));put(r,k=>k.ball(S,'#9fb0bd',.115,s*.1,0,-.03,{s:[1.15,.14,.75],seg:16}).ball(S,'#2f363d',.075,s*.19,0,-.05,{s:[1.1,.15,.65],seg:12}));J.wings.push([q,r,s])
      const l=G(in_,s*.065,.24,0),k2=G(l,0,-.11,0);put(l,k=>k.cyl(S,'#f0a02b',.018,.014,.12,0,-.055,0,{seg:8}).ball(S,c,.045,0,.01,0,{seg:10}));put(k2,k=>{k.cyl(S,'#f0a02b',.013,.013,.12,0,-.055,0,{seg:8});for(const t of [-.45,0,.45])k.box(S,'#f0a02b',.02,.012,.1,Math.sin(t)*.045,-.118,Math.cos(t)*.045,{ry:t,r:.005,seg:1});k.box(S,'#e08f1c',.075,.007,.055,0,-.12,.05,{r:.003,seg:1})});l.userData={y:.24,z:0,x:s};J.legs.push([l,k2])}
  }
  if(i===3){
    const b=J.body=G(in_,0,.17,0);put(b,k=>{k.add(S,new THREE.SphereGeometry(.3,26,12,0,6.283,0,PI/2),'#4a8a50',0,.02,0,{s:[.95,.88,1.15]}).ball(S,'#e8d9a0',.285,0,.02,0,{s:[.95,.3,1.15],seg:22}).tor(S,'#36693d',.29,.03,0,.03,0,{rx:PI/2,s:[.96,1.16,1],seg:34,seg2:8});for(let q=0;q<13;q++){const t=q?((q-1)%6)*1.047+(q>6?.52:0):0,R=q?q>6?.235:.15:0,y=.02+Math.sqrt(Math.max(0,1-(R/.3)**2))*.264;k.ball(S,q%2?'#79b765':'#8cc672',q>6?.05:.072,Math.cos(t)*R*.95,y-.012,Math.sin(t)*R*1.15,{s:[1,.4,1],seg:7,seg2:6})}})
    const h=J.head=G(b,0,.04,.28);put(h,k=>{k.add(S,cap(.055,.14),'#7fbf77',0,.03,.06,{rx:1.0}).ball(S,'#86c67e',.105,0,.1,.17,{s:[1,.92,1.12],seg:18}).tor(S,'#3f6b3a',.045,.006,0,.075,.25,{arc:PI,rz:PI,seg:12,seg2:5,s:[1,.5,1]});eye(k,.14,.235,.055,.028);scarf(k,.035,.075,.075)})
    const p=G(b,0,.0,-.32);put(p,k=>k.cyl(S,'#7fbf77',0,.035,.12,0,0,-.04,{rx:-PI/2,seg:10}));J.tail.push(p)
    for(const [x,z] of [[-1,.2],[1,.2],[-1,-.2],[1,-.2]]){const l=G(in_,x*.2,.16,z),k2=G(l,x*.07,-.06,0);put(l,k=>k.ball(S,'#7fbf77',.075,x*.03,-.02,0,{s:[1.2,.9,1],seg:12}));put(k2,k=>{k.cyl(S,'#86c67e',.055,.06,.1,0,-.045,0,{seg:14});for(const t of [-1,0,1])k.ball(S,'#f4efd8',.014,t*.03,-.085,.055,{seg:6})});l.userData={y:.16,z,b:z<0,x};J.legs.push([l,k2])}
  }
  root.userData={J,i,ph:0,mv:0,run:0,sit:0,idle:0,fly:0};return root}
// Yürüyüş, koşu, oturma, uçuş; adım sıklığı gerçek hıza bağlı olduğu için ayak kaymaz
export function animatePet(g,dt,v,t){
  const u=g.userData,J=u.J,i=u.i,L=Math.min(1,dt*9),sm=(k,x,q=L)=>u[k]+=(x-u[k])*q
  sm('mv',Math.min(1,v/1.2));sm('run',i<2?Math.max(0,Math.min(1,(v-3.4)/1.6)):0);u.idle=v>.1?0:u.idle+dt;sm('sit',i<2&&u.idle>1.6?1:0,Math.min(1,dt*4));sm('fly',i===2&&v>3?1:0,Math.min(1,dt*5))
  u.ph+=dt*v*(i===3?8:i===2?9:7-u.run*2.6);const p=u.ph,m=u.mv,R=u.run,K=u.sit,s=Math.sin,co=Math.cos,br=s(t*2.3)*.008
  if(i<2){
    // çapraz yürüyüşten dört nala geçiş
    const walk=[0,PI,PI,0],gal=[0,.55,PI+.2,PI+.75]
    J.legs.forEach(([l,k],n)=>{const d=l.userData,a=p+walk[n]*(1-R)+gal[n]*R,A=(.52+.3*R)*m,sw=-s(a)*A,li=Math.max(0,co(a))*(.95+.45*R)*m
      if(d.b){l.position.set(d.x*(.095+.035*K),d.y-.165*K,d.z+.05*K);l.rotation.x=(sw-.18)*(1-K)-1.35*K;k.rotation.x=(.34+li)*(1-K)+1.42*K}
      else{l.position.set(d.x*.095,d.y+.03*K,d.z-.03*K);l.rotation.x=(sw+.06)*(1-K)+.05*K;k.rotation.x=li-.0*K}})
    const bob=Math.abs(s(p))*.022*m*(1-R)+Math.max(0,s(p+.9))*.075*R
    J.root.position.y=bob;J.body.position.set(0,.42-.045*K+br,-.0-.03*K);J.body.rotation.set(s(p+.4)*.13*R-.66*K,0,s(p)*.035*m*(1-R))
    J.head.rotation.x=-s(p+.2)*.09*R+s(p*2)*.045*m*(1-R)+.56*K+br*2;J.head.rotation.y=(1-m)*s(t*.7)*.38;J.head.rotation.z=K*s(t*.43)*.16
    const hap=i===1?1:.35;J.tail.forEach((q,n)=>{q.rotation.y=s(t*(i===1?11:2.6)-n*.55)*(.3*hap+.05)*(1+.3*n);q.rotation.x=n?(i?.12:.3)-.12*R:(i?.75:.85)-.45*R+K*(i?-.1:-.55)+s(p*2)*.06*m})
    J.ears.forEach((e,n)=>{const q=n?1:-1;if(i){e.rotation.z=e.userData.z+q*(Math.abs(s(p))*.35*R+.05*m);e.rotation.x=-.35*R+s(p*2)*.12*m}else{e.rotation.x=-.3*R;e.rotation.z=e.userData.z+(s(t*1.7+n*2)>.93?q*.22:0)}})
    if(J.tongue){const o=.35+.65*Math.max(R,K);J.tongue.scale.set(1,o,1);J.tongue.rotation.x=.25+s(t*13)*.14*o}
  }
  if(i===2){const F=u.fly
    J.legs.forEach(([l,k],n)=>{const a=p+n*PI;l.rotation.x=-s(a)*.6*m*(1-F)+1.15*F;k.rotation.x=(Math.max(0,co(a))*.9*m+.0)*(1-F)+.35*F})
    const fl=s(t*15);J.root.position.y=Math.abs(s(p))*.018*m*(1-F)+F*(.62+fl*.045);J.body.rotation.set(.16*F,0,s(p)*.09*m*(1-F));J.body.position.y=.36+br
    J.head.position.z=.17+s(p*2)*.03*m*(1-F);J.head.rotation.x=-.12*F+(u.idle>1&&s(t*.9)>.75?.75:0)*(1-m);J.head.rotation.y=(1-m)*s(t*.8)*.6
    J.wings.forEach(([q,r,z])=>{q.rotation.set(0,z*1.42*(1-F),z*(-.12*(1-F)+fl*.62*F));q.position.x=z*(.13-.005*(1-F));r.rotation.set(0,z*.12*(1-F),z*(s(t*15-.7)*.55*F))})}
  if(i===3){
    J.legs.forEach(([l,k],n)=>{const a=p+[0,PI,PI,0][n],q=l.userData.x;l.rotation.y=-q*s(a)*.55*m;l.rotation.x=-Math.max(0,co(a))*.45*m;l.position.y=.16+Math.max(0,co(a))*.035*m;k.rotation.x=Math.max(0,co(a))*.4*m})
    J.root.position.y=Math.abs(s(p))*.012*m;J.body.rotation.z=s(p)*.075*m;J.body.rotation.y=s(p)*.05*m;J.body.position.y=.17+br;J.head.position.z=.25+.05*m+s(t*.8)*.02;J.head.rotation.x=-.12+s(p*2)*.05*m;J.head.rotation.y=(1-m)*s(t*.6)*.5;J.tail[0].rotation.y=s(t*4)*.35}
}
export function coffee(){const k=new Kit();
  // kahve köşesi
  k.box('wood','#a9693f',3,.95,1.5,4.45,.475,5.75,{r:.08}).box('gloss','#fbf6ec',3.15,.14,1.7,4.45,1.0,5.75,{r:.06})
  k.box('metal','#c94f3d',1.05,.75,.7,4,1.45,5.8,{r:.1}).box('metal','#e4e7eb',1.1,.1,.75,4,1.86,5.8,{r:.04}).box('metal','#30343b',.8,.06,.4,4,1.1,5.35,{r:.02});for(const i of [-.25,.25])k.cyl('metal','#d8dce2',.07,.05,.18,4+i,1.45,5.4,{seg:12})
  for(let i=0;i<3;i++)k.cyl('gloss',['#ffffff','#f2b134','#1f7f86'][i],.11,.085,.2,5.0+i*.3,1.17,5.55,{seg:16})
  for(let i=0;i<3;i++){k.cyl('glass','#fff',.15,.15,.4,5+i*.34,1.28,6.1,{seg:18}).cyl('matte',['#c98a4a','#6b3a22','#e8c9a0'][i],.125,.125,.24,5+i*.34,1.2,6.1,{seg:16}).cyl('wood','#8a5a36',.155,.155,.07,5+i*.34,1.51,6.1,{seg:16})}
  lamp(k,6,6.1);plant(k,5.7,4.4,1.05);return k.build()}
export function register2(){const k=new Kit();k.box('wood','#e2b888',3.1,.26,24,5.35,-.17,18.5,{r:.05});for(let z=8;z<31;z+=3.2)k.cyl('wood','#8b6040',.17,.19,3,6.85,-.4,z,{seg:12}).cyl('metal','#c9a25a',.2,.2,.07,6.85,1.12,z,{seg:14})
  k.box('wood','#1f6f78',2.1,.95,2.1,5,.475,5.35,{r:.08}).box('gloss','#fbf6ec',2.25,.14,2.3,5,1.0,5.35,{r:.06}).box('gloss','#2c3440',.95,.2,.8,4.85,1.17,5.2,{r:.06}).box('gloss','#1c222b',.75,.5,.07,4.85,1.55,5.05,{r:.05,rx:-.35}).box('fire','#ffd98a',.63,.38,.02,4.85,1.56,5.012,{r:.02,rx:-.35});return k.build()}
export function breakCorner(){const k=new Kit();k.cyl('wood','#d9a66c',.34,.34,.05,5.95,.62,-3.35,{seg:24}).cyl('metal','#2b3f47',.04,.04,.6,5.95,.3,-3.35,{seg:10}).cyl('gloss','#c8402f',.07,.055,.13,5.88,.71,-3.3,{seg:14}).cyl('gloss','#f2b134',.07,.055,.13,6.05,.71,-3.42,{seg:14});return k.build()}
// Şube dükkânı: x 0..8 arası güverte + tezgâh
export function stall(kind,color,title,x0){
  const k=new Kit(),g=new THREE.Group(),cx=4;deck(k,0,8,-6,6.6)
  k.box('wood','#8a5a36',5.2,3.1,.25,cx,1.55,-5.1,{r:.05}).box('wood','#a9693f',4.6,.95,1.3,cx,.475,-3.1,{r:.08}).box('gloss','#fbf6ec',4.8,.14,1.5,cx,1,-3.1,{r:.06})
  for(const i of [-1,1])k.cyl('wood','#7a4a2c',.08,.08,3,cx+i*2.45,1.5,-2.4,{seg:12})
  for(let i=0;i<9;i++)k.box('matte',i%2?'#fff7ea':color,.58,.07,3.1,cx-2.32+i*.58,3.0,-3.6,{rx:.28,r:.02,seg:1})
  for(let i=0;i<9;i++)k.box('gloss',i%2?'#fff7ea':color,.5,.34,.05,cx-2+i*.5,.6,-2.42,{r:.03,seg:1})
  const P=(i)=>cx-1.8+i*.72
  if(kind==='kahve'||kind==='cay'){k.box('metal',color,1,.75,.6,cx-1.4,1.45,-3.2,{r:.1}).box('metal','#e4e7eb',1.05,.1,.65,cx-1.4,1.86,-3.2,{r:.04});for(let i=2;i<6;i++)kind==='cay'?k.cyl('glass','#fff',.1,.075,.24,P(i),1.2,-2.9,{seg:16}).cyl('gloss','#b3401c',.075,.06,.17,P(i),1.17,-2.9,{seg:14}).cyl('gloss','#ffffff',.15,.13,.025,P(i),1.085,-2.9,{seg:18}):k.cyl('gloss','#ffffff',.12,.09,.22,P(i),1.18,-2.9,{seg:16}).cyl('matte','#4a2a18',.1,.1,.01,P(i),1.29,-2.9,{seg:16})}
  if(kind==='dondurma')for(let i=0;i<6;i++){const c=['#fff1dc','#f6a5bd','#7a4a2c','#a5d6a0','#f2c94c','#9fc5ea'][i];k.cyl('metal','#cfd4da',.27,.27,.12,P(i),1.12,-3.1,{seg:20});for(const [x,z] of [[-.1,0],[.1,.05],[0,-.1]])k.ball('icing',c,.16,P(i)+x,1.24,-3.1+z,{seg:12})}
  if(kind==='limonata'){for(let i=0;i<4;i++)k.cyl('glass','#fff',.17,.14,.5,P(i),1.33,-3,{seg:18}).cyl('gloss','#f7dc5c',.145,.12,.38,P(i),1.28,-3,{seg:18}).cyl('gloss','#e4502f',.014,.014,.5,P(i)+.05,1.5,-3,{seg:6,rz:-.2});for(let i=0;i<9;i++)k.ball('gloss','#f5cf2a',.13,P(4.4)+(i%3)*.22,1.17+Math.floor(i/6)*.18,-3.2+Math.floor(i%6/3)*.25,{s:[1.2,1,1],seg:12})}
  if(kind==='simit')for(let i=0;i<14;i++)k.tor('icing',i%2?'#b5651d':'#c9772c',.19,.065,P(i%5)+.2,1.13+Math.floor(i/5)*.12,-3+(i%2)*.1,{rx:PI/2,seg:20,seg2:8})
  if(kind==='waffle')for(let i=0;i<5;i++){k.box('icing','#d99a4e',.5,.09,.5,P(i)+.2,1.12,-3,{r:.03});for(const q of [-.15,0,.15])k.box('icing','#b8742c',.5,.03,.03,P(i)+.2,1.17,-3+q,{r:.01,seg:1}).box('icing','#b8742c',.03,.03,.5,P(i)+.2+q,1.17,-3,{r:.01,seg:1});k.ball('icing','#d2203c',.08,P(i)+.2,1.24,-3).ball('icing','#fff',.1,P(i)+.08,1.22,-2.92,{s:[1,.7,1]})}
  if(kind==='balik')for(let i=0;i<5;i++)k.add('icing',new THREE.CapsuleGeometry(.13,.36,5,12),'#d99a4e',P(i)+.2,1.18,-3,{rz:PI/2}).ball('metal','#9fb4c4',.12,P(i)+.2,1.27,-2.95,{s:[2,.55,.7]}).ball('matte','#5bab58',.11,P(i)+.05,1.25,-2.88,{s:[1.4,.4,.8]})
  if(kind==='cicek')for(let i=0;i<6;i++){k.cyl('matte','#c56a43',.2,.15,.3,P(i),1.2,-3,{seg:16});for(let q=0;q<7;q++){const t=q*2.4,R=.06+q*.022;k.cyl('matte','#3f8f4f',.012,.012,.3,P(i)+Math.cos(t)*R,1.45,-3+Math.sin(t)*R,{seg:5}).ball('icing',['#e4405f','#ffd257','#ffffff','#b98ae0','#f28b3c','#f6a5bd'][i],.075,P(i)+Math.cos(t)*R*1.3,1.62+(q%3)*.05,-3+Math.sin(t)*R*1.3,{seg:8,s:[1,.7,1]})}}
  plant(k,.8,-4.9,1);plant(k,7.2,-4.9,1,'#2f7d86');lamp(k,7.6,6);bollard(k,2,6.2);bollard(k,5.4,6.2);g.add(k.build())
  const s=decal(3.6,.8,(c,w,h)=>{c.fillStyle='#fff3dc';c.beginPath();c.roundRect(.03,.03,w-.06,h-.06,.14);c.fill();text(c,title,w/2,h/2+.03,title.length>10?.36:.44,'#7a2f1b')},{px:200});s.rotation.x=-.6;s.position.set(cx,3.62,-2.75);s.material.depthWrite=true;g.add(s)
  g.position.x=x0;return g}

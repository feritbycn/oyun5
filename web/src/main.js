import {THREE,M,T,water,decal,text,Kit,rnd} from './gfx.js'
import * as Mo from './models.js'
import {sounds} from './sounds.js'
const $=q=>document.querySelector(q),{clamp,lerp}=THREE.MathUtils,hyp=Math.hypot,TEST=location.hash==='#test'
// ---------- Simgeler ----------
const I={
  coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#f2a71b"/><circle cx="12" cy="11.3" r="9.3" fill="#ffd257"/><circle cx="12" cy="11.6" r="6.6" fill="#f2b02c"/><path d="M12 7.5l1.2 2.7 2.9.3-2.2 1.9.7 2.9-2.6-1.6-2.6 1.6.7-2.9-2.2-1.9 2.9-.3z" fill="#fff0b8"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 11.5l7-7 7 7"/></svg>',
  gem:'<svg viewBox="0 0 24 24"><path d="M6 4h12l4 6-10 11L2 10z" fill="#2bb7c4"/><path d="M6 4l2.500 6L12 4l3.500 6L18 4l4 6H2z" fill="#8ce9ee"/><path d="M8.500 10h7L12 21z" fill="#5fd6de"/></svg>',
  paw:'<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="5" cy="11" rx="2.200" ry="2.900"/><ellipse cx="9.300" cy="6.500" rx="2.200" ry="3"/><ellipse cx="14.700" cy="6.500" rx="2.200" ry="3"/><ellipse cx="19" cy="11" rx="2.200" ry="2.900"/><path d="M12 11c-3 0-6 3.500-6 6.500C6 20 8 21 9.500 20.500c1.600-.5 3.400-.5 5 0C16 21 18 20 18 17.500 18 14.500 15 11 12 11z"/></svg>',
  gift:'<svg viewBox="0 0 24 24"><rect x="3.500" y="11" width="17" height="10" rx="1.500" fill="#e0568a"/><rect x="2.500" y="7.500" width="19" height="4.500" rx="1.300" fill="#ee7aa6"/><path d="M10.300 7.500h3.400V21h-3.400z" fill="#ffd257"/><path d="M12 7.500C9 7.500 6.500 6 7.200 4 8 2 11 3 12 7.500zm0 0c3 0 5.500-1.500 4.800-3.500C16 2 13 3 12 7.500z" fill="none" stroke="#ffc22e" stroke-width="1.800"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.800l2.800 6 6.500.8-4.800 4.500 1.300 6.500L12 17.400l-5.800 3.200 1.300-6.500L2.700 9.600l6.500-.8z"/></svg>',
  bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="2.600"/><path d="M5 6v4c0 1.500 3.200 2.600 7 2.600s7-1.100 7-2.600V6M5 10v4c0 1.500 3.200 2.600 7 2.600s7-1.100 7-2.600v-4M3 20h18"/></svg>',
  oven:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 8.500h18M7 5.800h.1M11 5.800h.1"/><rect x="7" y="12" width="10" height="5.500" rx="1"/></svg>',
  chef:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10M7 16.500h10V13a4.200 4.200 0 10-2-7.500 4 4 0 00-6 0A4.200 4.200 0 107 13z"/></svg>',
  shoe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.500h18v-2c0-2-2-2.700-4.500-3.300C13.500 12.500 12 10 11 7L4 8.500c-.8 2-1 4.500-1 7zM12.500 10.500l-2 1M14.500 12.500l-1.500 1.400"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.500A1.500 1.500 0 016.500 3H19v15H6.500A1.500 1.500 0 005 19.500zM5 19.500A1.500 1.500 0 006.500 21H19v-3"/><circle cx="12" cy="10" r="3"/></svg>'}
const foodCol=[['#d99a4e','#3a1c10'],['#6b3a22','#f1dcb8'],['#e79aa0','#fff3ea'],['#a9c177','#5a2f1c']]
const food=k=>k?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#d28d45"/><circle cx="12" cy="12" r="9" fill="#f07aa0"/><circle cx="12" cy="12" r="3.500" fill="#fff"/><path d="M7 7l1 1M16 6l-1 1M18 13l-1-.5M7 16l1-.5M13 18.500l.5-1M5.500 11.500h1" stroke="#fff6d8" stroke-width="1.600" stroke-linecap="round"/></svg>':`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${foodCol[s.recipe][0]}"/>${[[8,8],[14,7],[16,13],[10,13],[12,17.500],[6.500,14.500]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.700" fill="${foodCol[s.recipe][1]}"/>`).join('')}</svg>`

// ---------- Kayıt ----------
const KEY='iskele-3d-2'
const s={cash:0,till:0,bag:[],stock:[],served:0,level:1,progress:0,time:0,capacity:0,oven:0,shoes:0,baker:0,recipe:0,silent:false,q:0,own:{},paid:{},pan:0,pans:0,gem:0,hire:[],pets:[],frac:0,left:[]}
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)for(const k in s)if(k in o&&typeof o[k]===typeof s[k])s[k]=o[k]}catch{}
let bag=s.bag.map(k=>({k,at:0})),stock=s.stock.map(k=>({k,at:0}))
function save(){s.bag=bag.map(b=>b.k);s.stock=stock.map(b=>b.k);s.left=tray.map(a=>a.map((x,i)=>x>-99?i:-1).filter(i=>i>=0));try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
window.save=save;setInterval(save,2000);addEventListener('pagehide',save)

// ---------- Ses ----------
let ac,buf=[]
function unlock(){if(!ac&&window.AudioContext){ac=new AudioContext();sounds.forEach((b,i)=>ac.decodeAudioData(Uint8Array.from(atob(b),x=>x.charCodeAt(0)).buffer,b=>buf[i]=b))}ac?.resume()}
function fx(i,r=1,v=1){if(!buf[i]||s.silent)return;const a=ac.createBufferSource(),g=ac.createGain();a.buffer=buf[i];a.playbackRate.value=r;g.gain.value=[.24,.4,.46][i]*v;a.connect(g).connect(ac.destination);a.start()}
const buzz=n=>{if(!s.silent)try{navigator.vibrate?.(n)}catch{}}

// ---------- Denge: ilk 5 bölüm kolay ----------
const easy=()=>s.level<=5
const goalAt=l=>Math.min(40,8+l*2),goal=()=>goalAt(s.level)   // bölüm hedefi (tepsi): 10, 12, 14, 16, 18…
const reward=()=>40+s.level*20
const patience=()=>easy()?0:Math.max(18,40-(s.level-6)*2)   // 0 = müşteri hiç sıkılmaz
const reach=()=>easy()?1.75:1.25
const cap=()=>20+s.capacity*5
const price=k=>1+s.recipe+(k?1:0)+(s.own.teras?1:0)
const petMul=()=>s.pets.length?Mo.petInfo[Math.max(...s.pets)][1]:1
const runV=()=>5.6+s.shoes*.55
const bakeT=()=>3/(1+s.oven*.5)
const names=['Güneşli Sabah','Öğle Telaşı','İkindi Esintisi','Altın Saat','Fener Işığı']
const ups=[['capacity','Büyük tepsi','Her seviyede 5 ürün daha taşı',40,6,'bag'],['shoes','Hızlı ayakkabı','Şef daha hızlı yürür',50,5,'shoe'],['oven','Güçlü fırın','Yeni tepsi daha çabuk pişer',60,5,'oven'],['baker','Çalışan eğitimi','Çalışanlar hızlanır, fazla taşır',80,5,'chef'],['recipe','Yeni tarif','Her ürün 1 para daha pahalı satılır',150,3,'book']]
const costOf=i=>Math.round(ups[i][3]*1.95**s[ups[i][0]])
const pads=[
  {id:'temiz',n:'Çöpü Temizle',c:25,x:4.95,z:-2.3},
  {id:'kasa',n:'Otomatik Kasa',c:400,x:2.38,z:1.0},
  {id:'donut',n:'Donut Fırını',c:500,x:-5.05,z:1.6},
  {id:'teras',n:'Teras Kafe',c:900,x:4.75,z:.85}]
const crew=[['Ece','Erken kalkar, tepsiye ilk o koşar'],['Mert','Yolda bir tane yemeyeceğine söz verdi'],['Zeynep','Kurabiyeleri sayarak taşır'],['Can','Donut kokusuna dayanamaz']]
const hireCost=()=>Math.round(75*1.5**s.hire.length),KASIYER=300,EGG=10

// ---------- Sahne ----------
const cv=$('canvas'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TEST})
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,1,160)
S.fog=new THREE.Fog('#bfe6ee',38,95);S.background=new THREE.Color('#bfe6ee')
{ // Stüdyo tarzı yansıma ortamı
  const e=new THREE.Scene(),sky=new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.ShaderMaterial({side:1,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.95,.9,.8),vec3(.42,.66,.95),smoothstep(0.,.7,h));c=mix(vec3(.32,.36,.36),c,smoothstep(-.12,.06,h));gl_FragColor=vec4(c,1.);}'}))
  e.add(sky);for(const [x,y,z,a,b,p] of [[8,12,6,6,6,9],[-10,8,-4,3,8,4],[0,9,12,10,1.5,5]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(a,b),new THREE.MeshBasicMaterial({color:new THREE.Color(p,p*.95,p*.85),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
  const g=new THREE.PMREMGenerator(R);S.environment=g.fromScene(e,.03).texture;g.dispose()}
const hemi=new THREE.HemisphereLight('#ffffff','#b59a7c',1),sun=new THREE.DirectionalLight('#fff',3)
sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=3;Object.assign(sun.shadow.camera,{left:-13,right:13,top:15,bottom:-15,near:2,far:70});S.add(hemi,sun,sun.target)
const fireL=[0,1].map(()=>{const l=new THREE.PointLight('#ff8a3a',26,9,1.8);l.position.set(0,1.3,-5.4);S.add(l);return l});fireL[1].position.x=-11.1
const lampL=[[-6,3.1,6],[6,3.1,6]].map(p=>{const l=new THREE.PointLight('#ffca7e',0,17,1.5);l.position.set(...p);S.add(l);return l})
const sea=new THREE.Mesh(new THREE.PlaneGeometry(260,260),water);sea.rotation.x=-Math.PI/2;sea.position.y=-.95;S.add(sea)
const rects=water.uniforms.rects.value;rects[0].set(0,-1.65,6.6,8.45);rects[1].set(1.65,18.5,1.95,12)

const themes=[ // sabah, öğle, ikindi, gün batımı, gece
  {sky:'#cfe9ee',deep:'#0f6f8c',shal:'#3fb9c4',sun:'#ffe2b8',i:3,h:.72,e:.36,p:[-9,15,6],l:0,x:1.0},
  {sky:'#aee0f2',deep:'#0b7aa8',shal:'#38c6d8',sun:'#fff6e4',i:3.3,h:.74,e:.36,p:[7,20,7],l:0,x:.98},
  {sky:'#f3dcb8',deep:'#17677f',shal:'#58b7ae',sun:'#ffd291',i:3.2,h:.66,e:.33,p:[13,13,4],l:.15,x:1},
  {sky:'#f0a98a',deep:'#2b4d78',shal:'#8a7fa6',sun:'#ff9c5b',i:3.1,h:.62,e:.28,p:[14,9,7],l:.6,x:1.02},
  {sky:'#1c2b4d',deep:'#0b1f3f',shal:'#1f5a7d',sun:'#8fb0ff',i:.95,h:.36,e:.13,p:[-8,17,8],l:1,x:1.12}]
const cur={sky:new THREE.Color(),deep:new THREE.Color(),shal:new THREE.Color(),sun:new THREE.Color(),i:0,h:0,e:0,l:0,x:1,p:new THREE.Vector3()},tc=new THREE.Color()
function theme(k){const o=themes[(s.level-1)%5];for(const c of ['sky','deep','shal','sun'])cur[c].lerp(tc.set(o[c]),k);for(const c of ['i','h','e','l','x'])cur[c]=lerp(cur[c],o[c],k);cur.p.lerp(v.set(...o.p),k)
  S.fog.color.copy(cur.sky);S.background.copy(cur.sky);sun.color.copy(cur.sun);sun.intensity=cur.i;hemi.intensity=cur.h;hemi.color.copy(cur.sky).lerp(tc.set('#fff'),.45);S.environmentIntensity=cur.e;R.toneMappingExposure=cur.x
  M.lamp.emissiveIntensity=.15+cur.l*3.2;lampL.forEach(l=>l.intensity=cur.l*70);const u=water.uniforms;u.deep.value.copy(cur.deep);u.shal.value.copy(cur.shal);u.sky.value.copy(cur.sky);u.sunC.value.copy(cur.sun).multiplyScalar(cur.i/3);u.sunD.value.copy(cur.p).normalize();u.glow.value=cur.l}
const v=new THREE.Vector3(),q=new THREE.Quaternion(),eu=new THREE.Euler(),mx=new THREE.Matrix4(),one=new THREE.Vector3(1,1,1),sc=new THREE.Vector3()

let left,right
const boats=[]
function buildWorld(){
  S.add(Mo.mainDock(),Mo.oven(0,'KURABİYE','#1f6f78'))
  for(const [a,b,c,x,z,r] of [['#f4efe4','#c8402f','#fff6e6',-10.5,9.5,.5],['#c8402f','#f4efe4',null,9.8,12,-.4],['#2f6f9d','#f2c14e','#f7d9c4',12,-13,2.2],['#f2c14e','#8a4a2a',null,-9.6,17,1.1]]){const o=Mo.boat(a,b,c);o.position.set(x,-1.05,z);o.rotation.y=r;S.add(o);boats.push(o)}
  gift=Mo.gift();gift.position.set(-3.1,.02,-.12);S.add(gift);if(s.own.donut)addLeft();if(s.own.teras)addRight();s.own.temiz?addDesk():(junk=Mo.trash(),junk.position.set(4.95,.02,-4.4),S.add(junk));if(s.pets.length)addPet()}
let gift,junk,petG
function addDesk(an){const d=Mo.desk();d.position.set(4.95,0,-4.5);S.add(d);S.add(crewD);if(an)pop(d)}
function addPet(){if(petG)S.remove(petG);petG=Mo.pet(Math.max(...s.pets));petP.x=p.x+1;petP.z=p.z+1;S.add(petG)}
const pops=[]
function pop(o){o.scale.setScalar(.01);pops.push({o,t:0})}
function addLeft(an){left=new THREE.Group();left.add(Mo.leftWing(),Mo.oven(-11.1,'DONUT','#a8465e'));S.add(left);rects[2].set(-11.2,-2.65,4.95,7.45);if(boats[0]&&s.own.donut)boats[0].position.set(-12,-1.05,11);if(an)pop(left)}
function addRight(an){right=Mo.rightWing();S.add(right);rects[3].set(10.3,.3,4.1,6.5);boats[2].position.set(19,-1.05,-13);if(an)pop(right)}
const walk=()=>[[-5.6,5.6,-5.9,3.75],...(s.own.donut?[[-15.2,-5,-5.9,3.6]]:[]),...(s.own.teras?[[5,13.4,-5.2,5.4]]:[])]
const inside=(x,z)=>walk().some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3])

// Örneklenmiş nesneler (tek çağrıda yüzlerce kurabiye)
class Pool{constructor(g,m,n,shadow=true){this.m=new THREE.InstancedMesh(g,m,n);this.n=0;this.max=n;this.m.castShadow=shadow;this.m.receiveShadow=shadow;this.m.frustumCulled=false;S.add(this.m)}
  put(x,y,z,ry=0,k=1,rx=0,rz=0,c){if(this.n>=this.max)return;mx.compose(v.set(x,y,z),q.setFromEuler(eu.set(rx,ry,rz)),typeof k==='number'?sc.setScalar(k):sc.set(...k));this.m.setMatrixAt(this.n,mx);if(c)this.m.setColorAt(this.n,tc.set(c));this.n++}
  end(){this.m.count=this.n;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true;this.n=0}}
const cookies=[0,1,2,3].map(()=>null);const cg=r=>cookies[r]||(cookies[r]=Mo.cookieGeo(r))
const foods=[new Pool(cg(s.recipe),M.food,240),new Pool(Mo.donutGeo(),M.icing,240)]
const billG=(()=>{const k=new Kit();k.box('matte','#4f9d62',.62,.1,.34,0,.05,0,{r:.02,seg:1}).box('matte','#f3ead2',.13,.106,.35,0,.05,0,{r:.01,seg:1}).box('matte','#7fc48d',.2,.104,.2,-.18,.05,0,{r:.01,seg:1});return k.geo()})()
const bills=new Pool(billG,M.matte,60)
const conf=new Pool(new THREE.BoxGeometry(.13,.02,.09),new THREE.MeshStandardMaterial({roughness:.5}),260,false);conf.m.setColorAt(0,tc)
const arrS=new THREE.Shape([[-.3,-.26],[0,.02],[.3,-.26],[.3,.06],[0,.34],[-.3,.06]].map(a=>new THREE.Vector2(...a)))
const arrows=new Pool(new THREE.ExtrudeGeometry(arrS,{depth:.05,bevelSize:.03,bevelThickness:.02,bevelSegments:2}).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#ff9d0a',emissive:'#ff7a00',emissiveIntensity:.5,roughness:.4}),40)
const trayG=(()=>{const k=new Kit();k.box('matte','#b0763f',1.02,.05,.56,0,0,0,{r:.024}).box('matte','#8a5630',1.06,.09,.04,0,.03,.28,{r:.015}).box('matte','#8a5630',1.06,.09,.04,0,.03,-.28,{r:.015});return k.geo()})()
const trays=new Pool(trayG,M.matte,8)
const steam=Array.from({length:14},(_,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:T.soft,transparent:true,depthWrite:false,opacity:0,color:'#fff'}));m.userData={t:i/14*3.4,i};S.add(m);return m})

// Alan işaretleri
function zoneD(w,h,str,c,fs=.5){const m=decal(w,h,(g,w,h,on)=>{g.fillStyle=on?c:'rgba(255,255,255,.55)';g.beginPath();g.roundRect(.06,.06,w-.12,h-.12,.28);g.fill();g.lineWidth=.09;g.strokeStyle=on?'#fff':c;g.stroke();text(g,str,w/2,h/2+.03,fs,on?'#fff':'#4a3a2c')},{px:170});m.position.y=.02;S.add(m);return m}
const dropD=zoneD(4.6,1.25,'BIRAK','#2f8a56');dropD.position.set(-3.2,.02,3.15)
const tillD=zoneD(2.9,1.7,'KASA','#d98a1f');tillD.position.set(4.15,.02,2.95);const sellD=zoneD(2.3,1.25,'SAT','#c8402f');sellD.position.set(.95,.02,3.15);const crewD=zoneD(2.3,1.3,'ÇALIŞANLAR','#1f7f86',.33);crewD.position.set(4.95,.02,-2.4);S.remove(crewD)
const panD=decal(3.7,.75,(g,w,h)=>{g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.roundRect(.04,.04,w-.08,h-.08,.24);g.fill();text(g,(goal()-s.pan)+' tepsi sonra hediye',w/2,h/2+.03,.38,'#7a2f1b')},{px:190});panD.position.set(-.75,.024,-.12);S.add(panD)
function padMesh(p){
  const m=decal(2.3,2.3,(g,w,h,a)=>{const f=a?.f||0,lock=false;g.fillStyle=lock?'rgba(70,62,54,.6)':'rgba(255,250,238,.95)';g.beginPath();g.roundRect(.08,.08,w-.16,h-.16,.34);g.fill()
    if(f){g.save();g.clip();g.fillStyle='#8fd6a2';g.fillRect(0,h*(1-f),w,h*f);g.restore()}
    g.setLineDash([.24,.13]);g.lineWidth=.08;g.strokeStyle=lock?'#d9cfc0':'#2f8a56';g.stroke();g.setLineDash([])
    const [a1,b1]=p.n.split(' ');text(g,a1,w/2,.52,.4,lock?'#fff':'#4a3a2c');text(g,b1,w/2,.92,.4,lock?'#fff':'#4a3a2c')
    {g.fillStyle='#2f8a56';g.beginPath();g.roundRect(.42,1.26,w-.84,.68,.2);g.fill();text(g,''+Math.ceil(p.c-(s.paid[p.id]||0)),w/2,1.63,.56,'#fff')}},{px:190})
  m.position.set(p.x,.022,p.z);S.add(m);p.m=m;p.f=-1;p.lk=null}
function drawPad(p){const f=(s.paid[p.id]||0)/p.c,lk=false;if(f!==p.f||lk!==p.lk){p.f=f;p.lk=lk;p.m.redraw({f})}}

// ---------- Oyun durumu ----------
let t=0,joy=null,keys={},paused=false,notice='',until=0,serveT=0,parts=[],flys=[],floats=[],hot=0
const p={x:0,z:1.6,y:0,g:null,face:Math.PI,v:0,w:0},ws=[],petP={x:1,z:2,face:0,v:0}
const tray=[0,1].map(o=>Array.from({length:35},(_,i)=>!s.left[o]||!s.left[o].length||s.left[o].includes(i)?-9:-999)),wait=[0,0],slide=[-9,-9],left35=o=>tray[o].reduce((n,x)=>n+(x>-99),0)
let queue=[],gone=[],cash1
const QX=.95,QZ=i=>7.35+i*1.12,slotV=i=>[-5.45+(i%6)*.9,1.12+Math.floor(i/24)*.13,4.6+Math.floor(i%24/6)*.5]
const bagPos=(a,i)=>{const h=Math.floor(i/2),sd=i%2?.24:-.24,lean=a.v*.0016*h*h,sn=Math.sin(a.face),cs=Math.cos(a.face),fw=.56-lean,sw=Math.sin(t*9)*a.v*.0006*h;return [a.x+sn*fw+cs*(sd+sw),a.y+1.12+h*.1,a.z+cs*fw-sn*(sd+sw)]}
function say(m,d=1.9){notice=m;until=t+d}
function confetti(x,y,z,n){for(let i=0;i<n;i++)parts.push({x,y,z,vx:(Math.random()-.5)*7,vy:3+Math.random()*5,vz:(Math.random()-.5)*7,r:Math.random()*6,l:1.3+Math.random()*.6,c:['#ffc22e','#ffffff','#e4553f','#35a7a0','#8c6bd1'][i%5]});if(parts.length>250)parts.splice(0,parts.length-250)}
function floatT(x,y,z,str){const e=document.createElement('div');e.className='fl';e.textContent=str;e.style.opacity=0;$('#over').append(e);floats.push({x,y,z,e,l:1})}
const fly=(k,a,b,d=.24,h=.9)=>flys.push({k,a,b,t:0,d,h})
let gi=0,crewSeen=false,still=0
function guest(i){
  const vip=s.served>3&&(s.served+queue.length+1)%7===0
  const src=vip?Mo.vips[gi++%3]:Mo.guests[gi++%Mo.guests.length],g=Mo.bind(src.clone());g.scale.setScalar(.95+Math.random()*.1);S.add(g)
  const c={g,vip,x:QX+(Math.random()-.5)*.12,z:QZ(i),y:0,face:Math.PI,v:0,need:s.served+queue.length<3?5:[5,5,10,10,15][Math.floor(Math.random()*(easy()?4:5))],k:!easy()&&s.own.donut&&Math.random()<.4?1:0,any:easy(),w8:0,got:0};queue.push(c);return c}

function moveTo(a,x,z,sp,dt){const dx=x-a.x,dz=z-a.z,d=hyp(dx,dz);if(d<.06){a.v=0;return true}const l=Math.min(d,sp*dt);a.x+=dx/d*l;a.z+=dz/d*l;a.v=sp;turn(a,Math.atan2(dx,dz),dt);return false}
function turn(a,f,dt){let d=(f-a.face+Math.PI*3)%(Math.PI*2)-Math.PI;a.face+=d*Math.min(1,dt*13)}
const onTray=a=>a.z<-.75&&a.z>-6.3?(Math.abs(a.x)<3.8?0:s.own.donut&&Math.abs(a.x+11.1)<3.8?1:-1):-1
function pick(a,list,max,dt,me){
  a.w-=dt;if(a.w>0||list.length>=max)return
  const o=onTray(a);let near=o;if(near<0&&a.z<0)near=Math.abs(a.x)<4.6?0:s.own.donut&&Math.abs(a.x+11.1)<4.6?1:-1;if(near<0)return
  let b=-1,bd=me?reach():1.7;const cx=near?-11.1:0
  for(let i=0;i<35;i++)if(tray[near][i]>-99&&t-slide[near]>1){const [x,z]=Mo.slotAt(i),d=hyp(a.x-x-cx,a.z-z);if(d<bd){bd=d;b=i}}
  if(b<0)return;const [x,z]=Mo.slotAt(b);tray[near][b]=-999;if(!left35(near)){wait[near]=bakeT();s.pan++;s.pans++;panD.redraw();if(s.pan>=goal())finishLevel();else if(me||s.pan%2===0)say(near?'Donut tepsisi bitti!':'Tepsi bitti, yenisi pişiyor')}
  list.push({k:near,at:t+.2});a.w=me?(easy()?.045:.06):.13;fly(near,[x+cx,.32,z],()=>bagPos(a,list.length-1),.2,1.1)
  if(me){fx(0,1+Math.min(1,list.length*.028));if(list.length===max){say('Tepsi doldu!');buzz(25)}}}
const room=k=>stock.filter(e=>e.k===k).length<(s.own.donut?24:48)   // her ürüne ayrı raf payı
function drop(a,list,dt,me){if(a.w>0||!list.length||stock.length>=48||a.z<2.3||Math.abs(a.x+3.2)>2.7)return
  const j=list.findLastIndex(e=>room(e.k));if(j<0){if(me)say('Vitrinde yer yok, satışı bekle',.6);return}const it=list.splice(j,1)[0],i=stock.length;stock.push({k:it.k,at:t+.26});a.w=me?.04:.1;fly(it.k,bagPos(a,list.length),slotV(i),.26,.8);if(me&&i%2)fx(0,.85)}
function sell(c){const j=c.any?stock.length-1:stock.findLastIndex(e=>e.k===c.k);if(j<0||stock[j].at>t)return false
  const e=stock.splice(j,1)[0];s.frac+=price(e.k)*(c.vip?2:1)*petMul();const g=Math.floor(s.frac+1e-6);s.frac-=g;c.got+=g;if(s.own.kasa)s.cash+=g;else s.till+=g;c.need--;c.w8=0;c.k2=e.k;fly(e.k,slotV(j),()=>[c.x+.1,1.25,c.z-.4],.26,1);fx(0,.8,.5);return true}
function leave(c,ok){queue.shift();c.ok=ok;c.t=0;gone.push(c);queue.length<8&&guest(8)}
function finishLevel(){const l=s.level,r=reward();s.cash+=r;s.gem+=EGG;s.pan=0;s.level++;panD.redraw();save();fx(2);buzz([30,40,60]);confetti(gift.position.x,1.2,gift.position.z,120);setTimeout(()=>showWin(l,r),TEST?0:900)}

function update(dt){
  t+=dt;theme(Math.min(1,dt*.9))
  // Oyuncu
  let dx=joy?joy.dx/46:(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),dz=joy?joy.dy/46:(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),m=hyp(dx,dz)
  if(m>.14){const k=Math.min(1,m)*runV();dx/=m;dz/=m;const nx=p.x+dx*k*dt,nz=p.z+dz*k*dt;if(inside(nx,p.z))p.x=nx;if(inside(p.x,nz))p.z=nz;p.v=k;turn(p,Math.atan2(dx,dz),dt)}else p.v=0
  still=p.v?0:still+dt
  for(const a of [p,...ws])a.y=lerp(a.y,onTray(a)>=0?.23:0,Math.min(1,dt*16))
  pick(p,bag,cap(),dt,true);drop(p,bag,dt,true)
  // Çalışanlar (yalnızca işe alınınca)
  while(ws.length<s.hire.length){const i=ws.length,g=Mo.helper(s.hire[i]);S.add(g);ws.push({x:3.4,z:-1.4-i*.3,y:0,g,face:0,v:0,w:0,bag:[],drop:false})}
  ws.forEach((w,n)=>{const mx=6+s.baker*2,sp=2.3+s.baker*.35
    if(w.bag.length>=mx)w.drop=true;if(!w.bag.length)w.drop=false
    const o=s.own.donut&&left35(1)&&(left35(1)>left35(0)||n%2)?1:0
    if(w.drop||(w.bag.length&&!left35(0)&&!(s.own.donut&&left35(1))))moveTo(w,-1.5-n*.8,3,sp,dt)
    else{if(!w.go||t>w.gt||tray[w.go[0]][w.go[1]]<-99){let b=null,bd=99;for(let i=0;i<35;i++)if(tray[o][i]>-99){const [x,z]=Mo.slotAt(i),d=hyp(x+(o?-11.1:0)-w.x,z-w.z)+(ws.some(q=>q!==w&&q.go&&q.go[0]===o&&q.go[1]===i)?4:0);if(d<bd){bd=d;b=[o,i]}}w.go=b;w.gt=t+5}
      if(w.go){const [x,z]=Mo.slotAt(w.go[1]);moveTo(w,x+(w.go[0]?-11.1:0),z+.35,sp,dt)}else w.v=0}
    pick(w,w.bag,mx,dt);drop(w,w.bag,dt)})
  // Fırınlar: tepsi tamamen boşalınca yenisi kayarak gelir
  for(const o of s.own.donut?[0,1]:[0])if(!left35(o)){wait[o]-=dt;if(wait[o]<=0){tray[o].fill(t);slide[o]=t;fx(1,.8,.5)}}
  // Hayvan şefi takip eder
  if(petG){const d=hyp(p.x-petP.x,p.z-petP.z);if(d>1.5)moveTo(petP,p.x,p.z,Math.min(runV()*1.02,d*2.6),dt);else petP.v=0;petG.position.set(petP.x,(onTray(petP)>=0?.23:0)+Math.abs(Math.sin(t*11))*.09*Math.min(1,petP.v),petP.z);petG.rotation.y=petP.face}
  // Müşteriler
  while(queue.length<8)guest(queue.length)
  queue.forEach((c,i)=>{if(moveTo(c,QX,QZ(i),i>6?5:2.9,dt))turn(c,Math.PI,dt)})
  const c=queue[0];serveT-=dt
  const seller=s.own.kasiyer||(Math.abs(p.x-.95)<1.2&&p.z>2.3)
  if(c&&c.v===0){
    if(seller&&serveT<=0&&c.need>0&&sell(c))serveT=.17
    else if(c.need>0&&patience()){c.w8+=dt;if(!c.any&&c.w8>patience()*.3&&stock.some(e=>e.at<=t))c.any=true // istediği yoksa eldekine razı olur
      if(c.w8>patience()){say('Müşteri sıkılıp gitti!');leave(c,c.got>0)}}
    if(c.need===0&&serveT<=0){s.served++;floatT(c.x,2.7,c.z-.5,'+'+c.got);fx(1,c.vip?1.25:1.05,.5);if(c.vip)confetti(c.x,2,c.z-.4,26);leave(c,true);serveT=.45}}
  for(const c of gone){c.t+=dt;c.t<.55?moveTo(c,2.75,8.2,3,dt):moveTo(c,2.75,40,3.1,dt);if(c.z>31){S.remove(c.g);c.dead=1}}gone=gone.filter(c=>!c.dead)
  // Kasa
  if(s.till&&Math.abs(p.x-4.15)<1.5&&p.z>2){const g=s.till;s.till=0;s.cash+=g;floatT(p.x,2.9,p.z,'+'+g);fx(1);buzz(20);confetti(4,1.4,4,16)}
  // Satın alma alanları
  for(const a of pads)if(!s.own[a.id]&&Math.abs(p.x-a.x)<1.05&&Math.abs(p.z-a.z)<1.05&&still>.45&&s.cash>0){
    const left=a.c-(s.paid[a.id]||0),n=Math.min(left,s.cash,Math.max(1,Math.ceil(a.c*dt/1.1)));s.cash-=n;s.paid[a.id]=(s.paid[a.id]||0)+n;if((hot+=dt)>.07){hot=0;fx(0,.9+s.paid[a.id]/a.c*.8,.6)}
    if(s.paid[a.id]>=a.c){s.own[a.id]=1;S.remove(a.m);fx(2);buzz(50);confetti(p.x,2,p.z,90);say(a.id==='temiz'?'Tertemiz! Artık çalışan alabilirsin':a.n+' açıldı!',2.6);if(a.id==='temiz'){S.remove(junk);addDesk(1)}if(a.id==='donut')addLeft(1);if(a.id==='teras')addRight(1);if(a.id==='kasa'){s.cash+=s.till;s.till=0;S.remove(tillD)}save()}}
  const cz=s.own.temiz&&Math.abs(p.x-4.95)<1.1&&Math.abs(p.z+2.4)<.75;if(cz&&!p.v&&!crewSeen){crewSeen=true;hirePanel()}if(!cz)crewSeen=false
  for(const a of parts){a.l-=dt;a.vy-=11*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;if(a.y<.04){a.y=.04;a.vx*=.8;a.vz*=.8;a.vy=0}}parts=parts.filter(a=>a.l>0)
  for(const a of flys)a.t+=dt/a.d;flys=flys.filter(a=>a.t<1)
  for(const a of floats){a.l-=dt*.95;a.y+=dt*1.3;if(a.l<=0)a.e.remove()}floats=floats.filter(a=>a.l>0)
  for(const a of pops){a.t=Math.min(1,a.t+dt*1.6);const k=a.t-1;a.o.scale.setScalar(1+2.2*k*k*k+1.2*k*k)}for(let i=pops.length;i--;)if(pops[i].t>=1){pops[i].o.scale.setScalar(1);pops.splice(i,1)}}

// Yönlendirme: sıradaki adım
function target(){
  const o=left35(0)?0:s.own.donut&&left35(1)?1:-1,here=onTray(p),full=bag.length>=cap()
  if(bag.length&&!full&&here>=0&&left35(here))return[clamp(p.x,(here?-11.1:0)-2.5,(here?-11.1:0)+2.5),-3,'Kurabiye topla']
  if(bag.length&&bag.some(e=>room(e.k)))return[-3.2,3.1,'Kurabiyeleri vitrine bırak']
  const af=pads.find(a=>!s.own[a.id]&&s.cash>=a.c-(s.paid[a.id]||0));if(af)return[af.x,af.z,af.n+' için alanda dur']
  if(s.own.temiz&&s.hire.length<4&&s.cash>=hireCost())return[4.95,-2.4,'Çalışan işe al']
  if(s.till>=40)return[4.15,2.9,'Paranı topla']
  if(stock.length&&!s.own.kasiyer)return[.95,3.1,'Kasada dur ve sat']
  if(s.till)return[4.15,2.9,'Paranı topla']
  if(o<0)return[p.x,p.z,'Yeni tepsi pişiyor…']
  return[o?-11.1:clamp(p.x,-2.5,2.5),-2.6,o?'Donut topla':'Fırından kurabiye topla']}

// ---------- Çizim ----------
const look=new THREE.Vector3(0,0,1),dir=new THREE.Vector3(0,14.4,11.2).normalize();let camD=20
function draw(dt){
  const lx=clamp(p.x,s.own.donut?-12:-1.9,s.own.teras?10.5:1.9),lz=clamp(p.z,-3.6,3.1)+.6,f=dt?1-Math.exp(-dt*6):1;look.x=lerp(look.x,lx,f);look.z=lerp(look.z,lz,f)
  cam.position.copy(look).addScaledVector(dir,camD);cam.lookAt(look);sun.target.position.copy(look);sun.position.copy(look).addScaledVector(cur.p,1.6);sea.position.x=look.x
  water.uniforms.t.value=t
  const pose=(a,carry)=>{a.g.position.set(a.x,a.y||0,a.z);a.g.rotation.y=a.face;Mo.animate(a.g,dt,a.v,carry,t)}
  pose(p,bag.length);for(const w of ws)pose(w,w.bag.length);queue.forEach(c=>pose(c,c.got>0));gone.forEach(c=>pose(c,c.ok));cash1.visible=!!s.own.kasiyer;Mo.animate(cash1,dt,0,false,t);gift.rotation.y=Math.sin(t*1.5)*.15;gift.position.y=.02+Math.abs(Math.sin(t*2.5))*.06*(s.pan/goal()>.7?1.6:.5)
  for(const o of s.own.donut?[0,1]:[0]){const cx=o?-11.1:0;const k=clamp((t-slide[o])/1,0,1),off=-5.6*(1-k)**3;for(let i=0;i<35;i++){if(tray[o][i]<-99)continue;const [x,z]=Mo.slotAt(i);if(z+off>-6.45)foods[o].put(cx+x,o?.33:.29,z+off,i*1.7,1)}}
  stock.forEach((e,i)=>{if(e.at<=t){const a=slotV(i);foods[e.k].put(a[0],a[1]+(e.k?.04:0),a[2],i*2.1,.84)}})
  for(const [a,l] of [[p,bag],...ws.map(w=>[w,w.bag])]){if(!l.length)continue;const sn=Math.sin(a.face),cs=Math.cos(a.face);trays.put(a.x+sn*.56,a.y+1.06,a.z+cs*.56,a.face);l.forEach((e,i)=>{if(e.at<=t){const b=bagPos(a,i);foods[e.k].put(b[0],b[1],b[2],i*2.3,[.56,.8,.56])}})}
  gone.concat(queue.slice(0,1)).forEach(c=>{if(c.got&&c.ok!==false)foods[c.k2||0].put(c.x+Math.sin(c.face)*.6,1.17,c.z+Math.cos(c.face)*.6,0,.6)})
  for(const a of flys){const b=typeof a.b==='function'?a.b():a.b,k=a.t;foods[a.k].put(lerp(a.a[0],b[0],k),lerp(a.a[1],b[1],k)+Math.sin(k*Math.PI)*a.h,lerp(a.a[2],b[2],k),k*3,.75,k*6.28)}
  const nb=Math.min(48,Math.ceil(s.till/2));for(let i=0;i<nb;i++)bills.put(3.2+(i%3)*.8,.02+Math.floor(i/6)*.1,3.95+Math.floor(i%6/3)*.42,(i*7%5-2)*.04)
  for(const a of parts)conf.put(a.x,a.y,a.z,a.r+t*3,Math.min(1,a.l*2),a.r+t*7,t*5,a.c)
  const [tx,tz,hint]=target(),d=hyp(tx-p.x,tz-p.z),yw=Math.atan2(tx-p.x,tz-p.z)
  if(d>1.5)for(let i=0,k=.95+(t*1.6%.75);k<d-.3&&i<12;i++,k+=.75)arrows.put(p.x+(tx-p.x)*k/d,.33,p.z+(tz-p.z)*k/d,yw+Math.PI,.78)
  for(const o of [...foods,bills,conf,arrows,trays])o.end()
  for(const m of steam){const u=m.userData,k=((t+u.t)%3.4)/3.4,ch=u.i%2;if(u.i>9&&!s.own.donut){m.visible=false;continue}m.visible=true;const cx=u.i>9?-11.1:0;if(ch){m.position.set(cx-2.7+Math.sin(t+u.i)*.2+k*.7,6.2+k*3,-8.5);m.scale.setScalar(.7+k*1.9);m.material.opacity=.42*(1-k)*Math.min(1,k*6)}else{m.position.set(cx-3+(u.i*1.37%6),.5+k*1.7,-4.6+(u.i*.61%2));m.scale.setScalar(.6+k*1.3);m.material.opacity=.17*(1-k)*Math.min(1,k*5)}}
  fireL.forEach((l,i)=>l.intensity=i&&!s.own.donut?0:24+Math.sin(t*13+i)*3+Math.sin(t*7.300)*3)
  boats.forEach((b,i)=>{b.position.y=-1.03+Math.sin(t*1.1+i*2)*.07;b.rotation.z=Math.sin(t*.9+i)*.045;b.rotation.x=Math.sin(t*.7+i*3)*.03})
  const od=p.z>2.3&&Math.abs(p.x+3.2)<2.7;if(od!==dropD.on)dropD.redraw(dropD.on=od);const ot=Math.abs(p.x-4.15)<1.5&&p.z>2;if(ot!==tillD.on)tillD.redraw(tillD.on=ot);const os=Math.abs(p.x-.95)<1.2&&p.z>2.3;if(os!==sellD.on)sellD.redraw(sellD.on=os)
  pads.forEach(a=>{if(!s.own[a.id]){drawPad(a);const near=s.cash>=a.c-(s.paid[a.id]||0);a.m.scale.setScalar(near?1+Math.sin(t*4)*.03:1)}})
  hud(hint);R.render(S,cam)}

// ---------- Arayüz ----------
let VW=1,VH=1;const setT=(e,x)=>{if(e.textContent!==x)e.textContent=x},setH=(e,x)=>{if(e._h!==x)e.innerHTML=e._h=x}
function at(e,x,y,z,dy=0){v.set(x,y,z).project(cam);e.style.transform=`translate(${((v.x*.5+.5)*VW).toFixed(1)}px,${((-v.y*.5+.5)*VH+dy).toFixed(1)}px) translate(-50%,-100%)`;return v.x>-1.05&&v.x<1.05&&v.y>-1&&v.y<1}
const E={ln:$('#ln'),lp:$('#lp'),bar:$('#bar i'),cash:$('#cash'),tip:$('#tip'),bag:$('#bag'),ord:$('#ord'),up:$('#up'),gem:$('#gem'),pet:$('#pet')}
function hud(hint){
  setT(E.ln,'Bölüm '+s.level);setT(E.lp,s.pan+'/'+goal()+' tepsi');E.bar.style.width=100*(s.pan+(1-left35(0)/35)*(left35(0)?1:0))/goal()+'%'
  setH(E.cash,I.coin+'<span>'+s.cash+'</span>');setT(E.tip,until>t?notice:hint);setH(E.gem,I.gem+'<span>'+s.gem+'</span>');const eg=s.gem>=EGG;if(E.pet._c!==eg){E.pet._c=eg;E.pet.innerHTML=I.paw+(eg?'<em>!</em>':'')}
  const can=ups.some((u,i)=>avail(i)&&s.cash>=costOf(i));if(E.up._c!==can){E.up._c=can;E.up.innerHTML=I.up+'Geliştir<em'+(can?'':' hidden')+'>!</em>'}
  E.bag.hidden=!bag.length;if(bag.length){const f=bag.length>=cap();setT(E.bag,f?'DOLU':bag.length+' / '+cap());E.bag.classList.toggle('full',f);at(E.bag,p.x,p.y+Math.max(2.35,1.4+bag.length*.05),p.z,-4)}
  const c=queue[0];E.ord.hidden=!(c&&c.need>0&&c.v===0&&at(E.ord,c.x,2.45,c.z,-2));if(!E.ord.hidden){const P=patience();setH(E.ord,'<span>'+food(c.any?0:c.k)+'×'+c.need+(c.vip?' <b>2x</b>':'')+'</span>'+(P?'<u><i></i></u>':''));if(P){const b=E.ord.querySelector('i'),k=1-c.w8/P;b.style.width=k*100+'%';b.style.background=k<.35?'#d8412f':k<.6?'#e9a83a':'#3f9d5a'}}
  for(const a of floats){at(a.e,a.x,a.y,a.z);a.e.style.opacity=Math.min(1,a.l*2)}}
const avail=i=>s[ups[i][0]]<ups[i][4]&&(ups[i][0]!=='baker'||s.hire.length)
const sec=$('section'),art=$('article')
function open(h,mid){joy=null;$('#joy').hidden=true;keys={};paused=true;sec.className=mid?'mid':'';art.innerHTML=h;sec.hidden=false}
function close(){sec.hidden=true;paused=false;last=performance.now()}
function shop(){open('<div class="hd"><h2>Geliştir</h2><span class="c">'+I.coin+s.cash+'</span></div>'+ups.map((u,i)=>{const l=s[u[0]],mx=l>=u[4],lk=u[0]==='baker'&&!s.hire.length,c=costOf(i);return `<button class="row" data-i="${i}" ${!avail(i)||s.cash<c?'disabled':''}><span class="ic">${I[u[5]]}</span><span><b>${u[1]}</b><small>${lk?'Önce bir çalışan işe al':u[2]}</small><span class="dots">${Array.from({length:u[4]},(_,k)=>`<i class="${k<l?'on':''}"></i>`).join('')}</span></span><span class="buy">${mx?'Tamam':lk?'Kilitli':I.coin+c}</span></button>`}).join('')+'<button class="big" data-x>Oyuna dön</button>')}
function settings(){open('<h2>Ayarlar</h2><p>Görüntü kalitesi. 4K en keskin görüntüyü verir ama güçlü telefon ister ve pili hızlı bitirir.</p><div class="seg">'+['Otomatik','Yüksek','4K'].map((n,i)=>`<button data-q="${i}" class="${s.q===i?'on':''}">${n}</button>`).join('')+'</div><p style="margin:0">Ses ve titreşim</p><div class="seg">'+['Açık','Kapalı'].map((n,i)=>`<button data-m="${i}" class="${+s.silent===i?'on':''}">${n}</button>`).join('')+'</div><button class="big" data-x>Oyuna dön</button>',true)}
function showWin(l,r){open(`<h2>${l}. bölüm tamam!</h2><p style="margin:0">${goalAt(l)} tepsi bitti, hediyen açıldı</p><div class="box">${I.gift}</div><div class="rews"><span class="rew">${I.coin}+${r}</span><span class="rew gm">${I.gem}+${EGG}</span></div><p style="margin:12px 0 0">${l===5?'Artık müşterilerin sabrı var: bekletirsen giderler.':'Sıradaki: '+names[l%5]}</p><button class="big" data-x>Devam et</button>`,true)}
function hirePanel(){const row=(i,ic,n,d,c,own)=>`<button class="row" data-h="${i}" ${own||s.cash<c?'disabled':''}><span class="ic">${I[ic]}</span><span><b>${n}</b><small>${d}</small></span><span class="buy">${own?'Çalışıyor':I.coin+c}</span></button>`
  open('<div class="hd"><h2>Çalışan al</h2><span class="c">'+I.coin+s.cash+'</span></div>'+crew.map((c,i)=>row(i,'chef',c[0],c[1],hireCost(),s.hire.includes(i))).join('')+row(9,'coin','Nermin, kasiyer','Sen toplarken kasada satış yapar',KASIYER,s.own.kasiyer)+'<button class="big" data-x>Oyuna dön</button>')}
function petPanel(){const b=s.pets.length?Math.max(...s.pets):-1;open('<div class="hd"><h2>Hayvan dostlar</h2><span class="c">'+I.gem+s.gem+'</span></div><p>En iyi hayvanın yanında gezer ve satış kazancını artırır. Elmas, bölüm hediyelerinden gelir.</p><div class="pets">'+Mo.petInfo.map((q,i)=>`<div class="${s.pets.includes(i)?'on':''}"><span style="color:${s.pets.includes(i)?q[3]:'#cdbda3'}">${I.paw}</span><b>${q[0]}</b><small>x${String(q[1]).replace('.',',')} kazanç</small><small>${i===b?'Yanında':'%'+q[2]+' şans'}</small></div>`).join('')+`</div><button class="big egg" data-e ${s.gem<EGG||s.pets.length>3?'disabled':''}>${s.pets.length>3?'Hepsi senin':'Yumurta aç '+I.gem+EGG}</button><button class="big" data-x>Oyuna dön</button>`)}
art.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;unlock();const d=b.dataset
  if('x'in d)close()
  else if('e'in d){s.gem-=EGG;const pool=Mo.petInfo.map((q,i)=>[i,q[2]]).filter(q=>!s.pets.includes(q[0]));let n=Math.random()*pool.reduce((m,q)=>m+q[1],0),k=pool[0][0];for(const q of pool){n-=q[1];if(n<=0){k=q[0];break}}s.pets.push(k);addPet();fx(2);buzz(40);save();petPanel();art.style.animation='none'}
  else if(d.h){const i=+d.h,c=i===9?KASIYER:hireCost();s.cash-=c;i===9?s.own.kasiyer=1:s.hire.push(i);fx(2);buzz(30);save();hirePanel();art.style.animation='none'}
  else if(d.i){const i=+d.i,c=costOf(i),y=art.scrollTop;s.cash-=c;s[ups[i][0]]++;if(ups[i][0]==='recipe')foods[0].m.geometry=cg(s.recipe);fx(2,1.1,.7);buzz(25);save();shop();art.style.animation='none';art.scrollTop=y}
  else if(d.q){s.q=+d.q;ratio=0;size();save();settings()}else if(d.m){s.silent=d.m==='1';fx(0);save();settings()}}
sec.onclick=e=>{if(e.target===sec&&sec.className!=='mid')close()}
E.pet.onclick=()=>{unlock();petPanel();art.style.animation=''};$('#gear').innerHTML=I.gear;$('#gear').onclick=()=>{unlock();settings()};E.up.onclick=()=>{unlock();shop();art.style.animation=''}
const jy=$('#joy')
cv.onpointerdown=e=>{unlock();if(joy)return;try{cv.setPointerCapture(e.pointerId)}catch{}joy={x:e.clientX,y:e.clientY,dx:0,dy:0,id:e.pointerId};jy.hidden=false;jy.style.left=joy.x+'px';jy.style.top=joy.y+'px';jy.firstChild.style.transform=''}
cv.onpointermove=e=>{if(joy?.id!==e.pointerId)return;joy.dx=e.clientX-joy.x;joy.dy=e.clientY-joy.y;const k=Math.max(1,hyp(joy.dx,joy.dy)/46);jy.firstChild.style.transform=`translate(${joy.dx/k}px,${joy.dy/k}px)`}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(joy?.id===e.pointerId){joy=null;jy.hidden=true}}
addEventListener('keydown',e=>{unlock();keys[e.key.toLowerCase()]=1;if(e.key==='Escape'&&paused)close()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
addEventListener('blur',()=>{joy=null;jy.hidden=true;keys={};save()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ac?.suspend()}else{ac?.resume();last=performance.now()}})

// ---------- Çözünürlük: otomatik uyum, yüksek, 4K ----------
let ratio=0,slow=0,fast=0
function size(){VW=innerWidth;VH=innerHeight;const L=Math.max(VW,VH),dpr=devicePixelRatio||1,k4=3840/L,mx=R.capabilities.maxTextureSize/L
  if(!ratio||s.q)ratio=Math.min(mx,s.q===2?k4:s.q===1?Math.min(Math.max(dpr,1.5),k4):Math.min(dpr,2.25))
  R.setPixelRatio(ratio);R.setSize(VW,VH,false)
  const sm=s.q===2?4096:s.q===1?3072:2048;if(sun.shadow.mapSize.x!==sm){sun.shadow.mapSize.set(sm,sm);sun.shadow.map?.dispose();sun.shadow.map=null}
  cam.aspect=VW/VH;cam.updateProjectionMatrix();camD=clamp(9.1/(2*Math.tan(cam.fov*Math.PI/360)*Math.min(cam.aspect,1)),17,30);if(paused&&cash1)draw(0)}
addEventListener('resize',size)
function adapt(ms){if(s.q||ms>200)return;if(ms>25){slow++;fast=0}else{slow=Math.max(0,slow-.5);if(ms<17.5)fast++}
  if(slow>45&&ratio>1){ratio=Math.max(1,ratio*.85);slow=0;size()}else if(fast>900&&ratio<Math.min(devicePixelRatio||1,2.25)){ratio=Math.min(ratio*1.1,devicePixelRatio);fast=-2000;size()}}

let last=0
function frame(n){const ms=n-last,dt=Math.min(.05,ms/1000);last=n;if(!paused){update(dt);draw(dt);adapt(ms)}requestAnimationFrame(frame)}
async function boot(){
  try{await Promise.race([Promise.all([document.fonts.load('800 20px Baloo','A'),document.fonts.load('800 20px Baloo','İşğ')]),new Promise(r=>setTimeout(r,1500))])}catch{}
  dropD.redraw();tillD.redraw();buildWorld();p.g=Mo.chef();S.add(p.g);cash1=Mo.cashier();cash1.position.set(.95,0,4.1);S.add(cash1)
  for(const a of pads)if(!s.own[a.id])padMesh(a);if(s.own.kasa)S.remove(tillD)
  size();theme(1);for(let i=0;i<8;i++)guest(i);update(.001);R.compile(S,cam);draw(0)
  $('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),600)
  if(TEST)window.T={s,p,bag,stock,step(n,dt=1/60){for(let i=0;i<n;i++)if(!paused)update(dt)},draw,close,get keys(){return keys},shop,settings,size,info:R.info,target,q:()=>queue,ws,tray,snap(){look.x=p.x;for(let i=0;i<30;i++)theme(.5);draw(0)},get paused(){return paused}}
  else{last=performance.now();requestAnimationFrame(frame)}}
boot()

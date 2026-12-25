import {yenile,ortala} from './devir.js'
import {HAFIF,THREE,M,T,water,decal,text,Kit,rnd} from './gfx.js'
import * as Mo from './models.js'
import {sounds} from './sounds.js'
import {CFG,URUN,TEKLIF,MAGAZA,GUNLUK,GELISTIR,ALAN,SUBE,VERI} from './config.js'
import {L,balon,dil,dilSec,DILLER,DILAD} from './i18n.js'
import {avatar,CAT} from './wardrobe.js'
import {ciz} from './mal.js'
import {ag,cevrimici} from './ag.js'
import {arenaKur,macOku,macSil,K} from './arena.js'
import {patronKur} from './patron.js'
import {OZELLIK} from './config.js'
import {FOOD} from './foods.js'
import * as G from './gelir.js'
import * as Vr from '../../server/varlik.mjs'
import {baslat as veriBaslat} from './veri.js'
const THUMB=typeof __THUMB__==='undefined'?{}:__THUMB__
const $=q=>document.querySelector(q),{clamp,lerp}=THREE.MathUtils,hyp=Math.hypot,TEST=location.hash==='#test'
// ---------- Simgeler ----------
const I={
  ev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v8.500a1.500 1.500 0 01-1.500 1.500h-13A1.500 1.500 0 014 19.500zM9.500 21v-6h5v6"/></svg>',
  coin:'<svg viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="2.5" fill="#2c8a4e"/><rect x="2.6" y="6.6" width="18.8" height="10.8" rx="1.4" fill="#5cc07f"/><circle cx="12" cy="12" r="4.700" fill="#e8f8ec"/><path d="M13.700 10.300c-.4-.6-1-.8-1.700-.8-1 0-1.700.5-1.700 1.200 0 1.700 3.500.8 3.500 2.600 0 .8-.8 1.300-1.800 1.300-.8 0-1.500-.3-1.900-.9M12 8.600v6.800" fill="none" stroke="#1f6b3b" stroke-width="1.100" stroke-linecap="round"/></svg>',
  bolt:'<svg viewBox="0 0 24 24"><path d="M13.500 2L4.500 13.500h6L9.500 22l9.500-12h-6.200z" fill="#ffc22e" stroke="#c9820a" stroke-width="1.200" stroke-linejoin="round"/></svg>',
  reg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="13" width="18" height="8" rx="2"/><path d="M6 13l1.500-6h9L18 13M9 3h6v4H9zM10 17h4"/></svg>',
  play:'<svg viewBox="0 0 24 24"><rect x="1.500" y="4" width="21" height="16" rx="4" fill="#fff"/><path d="M9.500 8.200v7.600l6.500-3.800z" fill="#c8402f"/></svg>',
  noad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.500v5l4.500-2.500zM3.500 21.500l17-19" /></svg>',
  vit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18v3H3zM5 13v7M19 13v7M5 17h14M4 10l2-6h12l2 6M10 4l-1 6M14 4l1 6"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.500"/><path d="M9 4V2.800h6V4M8.500 11l1.300 1.300 2.200-2.500M14.500 11.500h1M8.500 16.500l1.300 1.300 2.200-2.500M14.500 17h1"/></svg>',
  shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.500V6.300A2.200 2.200 0 1014.200 4M12 7.500L2.800 14.800c-1 .8-.4 2.400.9 2.400h16.600c1.300 0 1.900-1.600.9-2.400z"/></svg>',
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
const food=k=>THUMB['food_'+URUN[k].id]?`<img src="${THUMB['food_'+URUN[k].id]}" alt="">`:I.bag
const nf=n=>{n=Math.floor(n);if(n<1e4)return ''+n;const u=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],i=Math.min(u.length-1,Math.floor(Math.log10(n)/3)),x=n/10**(i*3);return (x<100?x.toFixed(1):x.toFixed(0)).replace('.',dil()==='en'?'.':',')+u[i]}

// ---------- Kayıt ----------
const mac=macOku(),KEY=mac?'iskele-mac-kayit':'iskele-3d-2',KEY4='iskele-3d-4',away=()=>s.last?(Date.now()-s.last)/6e4:0
const s={cash:0,till:0,bag:[],stock:[],served:0,level:1,progress:0,time:0,capacity:0,oven:0,shoes:0,baker:0,recipe:0,silent:false,q:0,own:{},paid:{},pan:0,pans:0,gem:0,hire:[],pets:[],frac:0,left:[],lv:{},bst:{para:0,hiz:0,yardimci:0,kasiyer:0},bake:[0,1],wear:{char:'usta',outfit:'klasik',hat:'toque',shoe:'siyah'},items:[],noads:false,lang:'',day:'',streak:0,last:0,tok:[],serve:0,vitrin:0,pet:-1,mola:0,lc:{},pl:{},sube:[],sk:[],gorev:[],st:{sat:0,tepsi:0,kazan:0,vip:0,gelis:0},rek:{odul:0,zorunlu:0,tur:{},gun:'',gunN:0,son:0},ad:'',gr:[],v:0,
  varlik:[],garaj:2,otopark:[],basari:[],koz:{},ulke:'',alinan:0,sezon:{},tanit:0,mac:{n:0,g:0,m:0,b:0,seri:0,en:0},gecmis:[],oyn:0,bild:{},ar:{},sonuclar:[],yedekZ:0}
const ESKI=Object.keys(s).slice(0,Object.keys(s).indexOf('varlik')) // 3.4'ün tanıdığı alanlar
if(!mac)try{const o=localStorage.getItem(KEY);if(o&&!localStorage.getItem('iskele-3d-2-yedek34'))localStorage.setItem('iskele-3d-2-yedek34',o)}catch{} // 4.0'a geçmeden önceki kayıt, dokunulmadan saklanır
if(!mac)try{const j=sessionStorage.getItem('iskele-yukle');if(j){sessionStorage.removeItem('iskele-yukle');localStorage.setItem(KEY,j);localStorage.setItem(KEY4,j)}}catch{} // buluttan geri yükleme
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)for(const k in s)if(k in o&&typeof o[k]===typeof s[k])s[k]=o[k]}catch{}
// Yeni sürüm alanları ayrı kopyadan geri gelir: 3.4'e dönüp tekrar 4.0'a geçilse bile kaybolmaz
if(!mac)try{const o=JSON.parse(localStorage.getItem(KEY4));if(o)for(const k in s)if(!ESKI.includes(k)&&k in o&&typeof o[k]===typeof s[k])s[k]=o[k]}catch{}
if(mac&&!localStorage.getItem(KEY)){let o={};try{o=JSON.parse(localStorage.getItem('iskele-3d-2'))||{}}catch{}Object.assign(s,{cash:K.PARA,own:{kasa:1,temiz:1},v:4,ad:o.ad||'',lang:o.lang||'',wear:o.wear||s.wear,q:o.q||0,silent:!!o.silent,noads:!!o.noads})}
for(const k of ['gozluk','aks'])s.wear[k]=s.wear[k]||'yok'
const AR=mac?arenaKur(mac,s,ag):null,arS=k=>(s[k]/K.ADIM)|0
for(const k of ['para','hiz','yardimci','kasiyer'])s.bst[k]=+s.bst[k]||0
for(const i of s.hire)s.lv[i]=s.lv[i]||1+s.baker;if(s.own.kasiyer)s.lv.k=s.lv.k||1
for(const i in s.lv)if(i!=='k')s.lc[i]=s.lc[i]||s.lv[i];for(const i of s.pets)s.pl[i]=s.pl[i]||1
if(!s.v){s.capacity=Math.ceil(s.capacity*2.5);s.shoes*=2;s.recipe*=4;s.v=4} // eski kayıtlar yeni ölçeğe
if(!s.ad)s.ad='Oyuncu'+(1000+Math.floor(Math.random()*9000))
dilSec(s.lang)
try{localStorage.setItem('iskele-q',s.q)}catch{}
let bag=s.bag.map(k=>({k,at:0})),stock=s.stock.map(k=>({k,at:0}))
function save(){if(AR&&AR.bitti)return;s.bag=bag.map(b=>b.k);s.stock=stock.map(b=>b.k);s.left=tray.map(a=>a.map((x,i)=>x>-99?i:-1).filter(i=>i>=0));s.last=Math.max(s.last,Date.now());try{const j=JSON.stringify(s);localStorage.setItem(KEY,j);if(!AR)localStorage.setItem(KEY4,j)}catch{}}
let ready=false;window.save=()=>ready&&save();setInterval(window.save,2000);addEventListener('pagehide',window.save)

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
const capL=l=>20+(l<21?l*2:40+(l-20)),cap=()=>capL(s.capacity),stokL=l=>48+l*6,stok=()=>stokL(s.vitrin)
const zam=()=>1+CFG.bolumKazanc*(s.level-1)
const recL=l=>1+l*.05,enIyi=()=>Math.max(...URUN.filter((u,i)=>!i||s.own[u.id]).map(u=>u.fiyat))
const price=k=>AR?K.FIYAT*recL(s.recipe):((k===6?enIyi()*CFG.altinKat:URUN[k].fiyat)+(s.own.teras?1:0))*recL(s.recipe)*zam()
const petM=i=>Mo.petInfo[i][1]+.01*((s.pl[i]||1)-1),petBest=()=>s.pets.reduce((b,i)=>b<0||petM(i)>petM(b)?i:b,-1),petSel=()=>s.pets.includes(s.pet)?s.pet:petBest(),petMul=()=>s.pets.length?petM(petBest()):1
const spdL=l=>5.2+3.4*l/(l+18)
const shoeB=()=>AR?0:(CAT.shoe.find(q=>q[0]===s.wear.shoe)||[0,0,0,0])[3]/100
const runV=()=>spdL(s.shoes)*(1+shoeB())*(s.bst.hiz>0?2:1)
const bakeL=l=>3.2/(1+l*.1),bakeT=()=>bakeL(s.oven),serL=l=>.19/(1+l*.05)
const ups=GELISTIR,costOf=i=>AR?K.fiyatU(ups[i][0],arS(ups[i][0])):Math.round(ups[i][1]*ups[i][2]**s[ups[i][0]])
const SX=i=>14.2+i*8,subeCost=i=>Math.round(CFG.sube*CFG.subeArtis**i),subeUp=i=>Math.round(subeCost(i)*CFG.subeGelistir*CFG.subeGelistirArtis**(s.sube[i]-1)),subeInc=(i,l=s.sube[i])=>CFG.subeGelir*CFG.subeGelirArtis**i*(1+.18*(l-1)),subeAd=i=>L('b_'+SUBE[i%SUBE.length][0])+(i>=SUBE.length?' '+(Math.floor(i/SUBE.length)+1):'')
const curB=()=>{const i=Math.floor((p.x-14.2)/8);return i>=0&&i<s.sube.length?i:-1}
const pads=[
  {id:'temiz',n:()=>L('temiz'),c:ALAN.temiz,x:4.95,z:-2.3},
  {id:'kasa',n:()=>L('kasa'),c:ALAN.kasa,x:2.38,z:1.0},
  {id:'teras',n:()=>L('teras'),c:ALAN.teras,x:4.75,z:.85},
  {id:'kasa2',n:()=>L('kasa2'),c:ALAN.kasa2,x:4.75,z:.85,need:'teras'},
  ...URUN.slice(1,6).map((u,i)=>({id:u.id,n:()=>L('firinP',L(u.id)),c:u.ac,x:i?-9:-5.05,z:i?1.9:1.6,need:i?URUN[i].id:0,urun:1})),
  {id:'sube',rep:1,need:'teras',n:()=>L('subeYeni'),get c(){return subeCost(s.sube.length)},get x(){const n=s.sube.length;return n?SX(n)-1.35:11.6},get z(){return s.sube.length?3.4:.5},buy(){s.sube.push(1);s.sk.push(0);say(L('kasaD',subeAd(s.sube.length-1)),2.6);rightRect();subeler(1)}},
  {id:'subeG',rep:1,need:'teras',vis:()=>curB()>=0,n:()=>L('subeGel'),get c(){return subeUp(Math.max(0,curB()))},get x(){return SX(Math.max(0,curB()))+2.6},z:.6,buy(){const i=curB();if(i<0)return;s.sube[i]++;say(subeAd(i)+' '+L('sv')+' '+s.sube[i]+'  +'+nf(subeInc(i)*10)/10+'$/'+L('sn'),1.6)}}]
const padOpen=a=>!AR&&(a.rep?!a.vis||a.vis():!s.own[a.id])&&(!a.need||s.own[a.need])
const crew=['Ece','Mert','Zeynep','Can','Selin','Baran','Ayşe','Emre'],EGG=CFG.yumurta
const hireCost=()=>Math.round(CFG.calisan*CFG.calisanArtis**s.hire.length)
const lvCost=(i,u)=>{const l=(u==='c'?s.lc:s.lv)[i]||1;return Math.round((i==='k'||i==='k2'?CFG.kasiyerHiz:(u==='c'?CFG.calisanKap:CFG.calisanHiz)*(1+Math.max(0,s.hire.indexOf(+i))*.35))*CFG.gelistirArtis**(l-1))}
const molaL=m=>1+.6*m/(m+25),molaCost=()=>Math.round(CFG.mola*CFG.molaArtis**s.mola),petCost=i=>Math.round(CFG.hayvan*(1+i*.8)*CFG.hayvanArtis**((s.pl[i]||1)-1))
const wCap=l=>5+(l<16?l:15+Math.floor((l-15)/2)),wSpd=l=>(2.1+2.4*(l-1)/(l+12))*molaL(s.mola),sellT=l=>Math.max(.03,.36/(1+.09*(l-1)))
const cashierOn=()=>!AR&&s.own.kasiyer||s.bst.kasiyer>0
const menu=o=>URUN.map((u,i)=>i).filter(i=>URUN[i].firin===o&&(!i||s.own[URUN[i].id]))

// ---------- Sahne ----------
const cv=$('canvas'),R=new THREE.WebGLRenderer({canvas:cv,antialias:!HAFIF,powerPreference:'high-performance',preserveDrawingBuffer:TEST})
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
const ov=[],sign=o=>ov[o].userData.sign.redraw(L(URUN[s.bake[o]].id).toLocaleUpperCase(dil()))
const boats=[]
function buildWorld(){
  ov[0]=Mo.oven(0,'','#1f6f78');S.add(Mo.mainDock(),ov[0])
  for(const [a,b,c,x,z,r] of [['#f4efe4','#c8402f','#fff6e6',-10.5,9.5,.5],['#c8402f','#f4efe4',null,9.8,12,-.4],['#2f6f9d','#f2c14e','#f7d9c4',12,-13,2.2],['#f2c14e','#8a4a2a',null,-9.6,17,1.1]]){const o=Mo.boat(a,b,c);o.position.set(x,-1.05,z);o.rotation.y=r;S.add(o);boats.push(o)}
  gift=Mo.gift();gift.position.set(-3.1,.02,-.12);S.add(gift);if(s.own.donut)addLeft();if(s.own.teras)addRight();if(!s.own.kasa2)S.add(kahveG=Mo.coffee());else addKasa2();subeler();s.own.temiz?addDesk():(junk=Mo.trash(),junk.position.set(4.95,.02,-4.4),S.add(junk));if(s.pets.length)addPet()}
let gift,junk,petG,kahveG,cash2,mudur
function addKasa2(an){if(kahveG)S.remove(kahveG);const g=Mo.register2();S.add(g);cash2=Mo.cashier();cash2.position.set(5,0,4.1);S.add(cash2);rects[4].set(5.35,18.5,1.55,12);if(an){pop(g);while(lanes[1].q.length<8)guest(lanes[1].q.length,lanes[1])}}
const subG=new Map(),subD=new Map(),rightRect=()=>rects[3].set((6.4+SX(s.sube.length))/2,.3,(SX(s.sube.length)-6.4)/2,6.5)
function subeler(an){ // yalnızca yakındaki şubeler sahnede durur
  for(let i=0;i<s.sube.length;i++){const near=Math.abs(SX(i)+4-p.x)<17,g=subG.get(i);if(near&&!g&&subD.has(i)){const q=subD.get(i);subD.delete(i);S.add(q);subG.set(i,q)}else if(near&&!g){const [k,c]=SUBE[i%SUBE.length],q=Mo.stall(k,c,subeAd(i).toLocaleUpperCase(dil()),SX(i)),n=[];const sel=Mo.helper(i%8);sel.position.set(4,0,-4.1);q.add(sel);n.push(sel);for(let j=0;j<2;j++){const m=Mo.bind(Mo.guests[(i*3+j*4)%Mo.guests.length].clone());m.position.set(3.2+j*1.5,0,-1.5+j*.15);m.rotation.y=Math.PI;q.add(m);n.push(m)}q.userData.n=n;S.add(q);subG.set(i,q);if(an&&i===s.sube.length-1)pop(q)}else if(!near&&g){S.remove(g);subG.delete(i);subD.set(i,g);if(subD.size>4){const [e,z]=subD.entries().next().value;subD.delete(e);z.traverse(o=>{if(o.geometry&&o.parent===z.children[0])o.geometry.dispose()})}}}}
function addDesk(an){const d=Mo.desk();d.position.set(4.95,0,-4.5);S.add(d);d.add((()=>{const b=Mo.breakCorner();b.position.set(-4.95,0,4.5);return b})());mudur=avatar({char:'dede',outfit:'takim',hat:'yok',shoe:'loafer'});mudur.position.set(6.02,0,-4.45);mudur.rotation.y=-.7;S.add(mudur);S.add(crewD);if(an)pop(d)}
function addPet(){if(petG)S.remove(petG);petG=Mo.pet(petSel());petP.x=p.x+1;petP.z=p.z+1;S.add(petG)}
const pops=[]
function pop(o){o.scale.setScalar(.01);pops.push({o,t:0})}
function addLeft(an){left=new THREE.Group();ov[1]=Mo.oven(-11.1,'','#a8465e');sign(1);left.add(Mo.leftWing(),ov[1]);S.add(left);rects[2].set(-11.2,-2.65,4.95,7.45);if(boats[0]&&s.own.donut)boats[0].position.set(-12,-1.05,11);if(an)pop(left)}
function addRight(an){right=Mo.rightWing();S.add(right);rightRect();boats[2].position.set(19,-1.05,-13);if(an)pop(right)}
const walk=()=>[[-5.6,5.6,-5.9,3.75],...(s.own.donut?[[-15.2,-5,-5.9,3.6]]:[]),...(s.own.teras?[[5,13.4,-5.2,5.4],...(s.sube.length?[[13,SX(s.sube.length)-.8,-1.7,5.4]]:[])]:[])]
const inside=(x,z)=>walk().some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3])

// Örneklenmiş nesneler (tek çağrıda yüzlerce kurabiye)
class Pool{constructor(g,m,n,shadow=true){this.m=new THREE.InstancedMesh(g,m,n);this.n=0;this.max=n;this.m.castShadow=shadow;this.m.receiveShadow=shadow;this.m.frustumCulled=false;S.add(this.m)}
  put(x,y,z,ry=0,k=1,rx=0,rz=0,c){if(this.n>=this.max)return;mx.compose(v.set(x,y,z),q.setFromEuler(eu.set(rx,ry,rz)),typeof k==='number'?sc.setScalar(k):sc.set(...k));this.m.setMatrixAt(this.n,mx);if(c)this.m.setColorAt(this.n,tc.set(c));this.n++}
  end(){this.m.count=this.n;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true;this.n=0}}
const foods=URUN.map((u,i)=>{let q=null;return{put(...a){(q||(q=new Pool(FOOD[i](),i===6?M.metal:i?M.icing:M.food,420))).put(...a)},end(){q&&q.end()}}}) // modeller ilk gerektiğinde kurulur
const billG=(()=>{const k=new Kit();k.box('matte','#4f9d62',.62,.1,.34,0,.05,0,{r:.02,seg:1}).box('matte','#f3ead2',.13,.106,.35,0,.05,0,{r:.01,seg:1}).box('matte','#7fc48d',.2,.104,.2,-.18,.05,0,{r:.01,seg:1});return k.geo()})()
const bills=new Pool(billG,M.matte,110)
const conf=new Pool(new THREE.BoxGeometry(.13,.02,.09),new THREE.MeshStandardMaterial({roughness:.5}),340,false);conf.m.setColorAt(0,tc)
const arrS=new THREE.Shape([[-.3,-.26],[0,.02],[.3,-.26],[.3,.06],[0,.34],[-.3,.06]].map(a=>new THREE.Vector2(...a)))
const arrows=new Pool(new THREE.ExtrudeGeometry(arrS,{depth:.05,bevelSize:.03,bevelThickness:.02,bevelSegments:2}).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#ff9d0a',emissive:'#ff7a00',emissiveIntensity:.5,roughness:.4}),40)
const trayG=(()=>{const k=new Kit();k.box('matte','#b0763f',1.02,.05,.56,0,0,0,{r:.024}).box('matte','#8a5630',1.06,.09,.04,0,.03,.28,{r:.015}).box('matte','#8a5630',1.06,.09,.04,0,.03,-.28,{r:.015});return k.geo()})()
const trays=new Pool(trayG,M.matte,14)
const steam=Array.from({length:14},(_,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:T.soft,transparent:true,depthWrite:false,opacity:0,color:'#fff'}));m.userData={t:i/14*3.4,i};S.add(m);return m})

// Alan işaretleri
function zoneD(w,h,str,c,fs=.5){const m=decal(w,h,(g,w,h,on)=>{g.fillStyle=on?c:'rgba(255,255,255,.55)';g.beginPath();g.roundRect(.06,.06,w-.12,h-.12,.28);g.fill();g.lineWidth=.09;g.strokeStyle=on?'#fff':c;g.stroke();text(g,str,w/2,h/2+.03,fs,on?'#fff':'#4a3a2c')},{px:170});m.position.y=.02;S.add(m);return m}
const dropD=zoneD(4.6,1.25,L('birak'),'#2f8a56');dropD.position.set(-3.2,.02,3.15)
const tillD=zoneD(2.9,1.7,L('kasaZ'),'#d98a1f');tillD.position.set(4.15,.02,2.95);const sellD=zoneD(2.3,1.25,L('sat'),'#c8402f');sellD.position.set(.95,.02,3.15);const crewD=zoneD(2.3,1.3,L('calisanlarZ'),'#1f7f86',.33);crewD.position.set(4.95,.02,-2.4);S.remove(crewD)
const panD=decal(3.7,.75,(g,w,h)=>{g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.roundRect(.04,.04,w-.08,h-.08,.24);g.fill();const z=L('sonraHediye',goal()-s.pan);text(g,z,w/2,h/2+.03,z.length>23?.28:.36,'#7a2f1b')},{px:190});panD.position.set(-.75,.024,-.12);S.add(panD)
function padMesh(p){
  const m=decal(2.3,2.3,(g,w,h,a)=>{const f=a?.f||0,lock=false;g.fillStyle=lock?'rgba(70,62,54,.6)':'rgba(255,250,238,.95)';g.beginPath();g.roundRect(.08,.08,w-.16,h-.16,.34);g.fill()
    if(f){g.save();g.clip();g.fillStyle='#8fd6a2';g.fillRect(0,h*(1-f),w,h*f);g.restore()}
    g.setLineDash([.24,.13]);g.lineWidth=.08;g.strokeStyle=lock?'#d9cfc0':'#2f8a56';g.stroke();g.setLineDash([])
    const [a1,b1='']=p.n().split(/ (?=[^ ]+$)/),fs=a1.length>9||b1.length>9?.33:.4;text(g,a1,w/2,.52,fs,'#4a3a2c');text(g,b1,w/2,.92,fs,'#4a3a2c')
    {g.fillStyle='#2f8a56';g.beginPath();g.roundRect(.42,1.26,w-.84,.68,.2);g.fill();const c=p.c-(p.rep?0:s.paid[p.id]||0);text(g,nf(c)+'$',w/2,1.63,c>999?.46:.54,'#fff')}},{px:190})
  m.position.set(p.x,.022,p.z);S.add(m);p.m=m;p.f=-1;p.lk=null}
function drawPad(p){const f=Math.round(Math.min(1,p.hold||0)*30)/30,k=f+'|'+p.c;p.m.position.set(p.x,.022,p.z);if(k!==p.f){p.f=k;p.m.redraw({f})}}

// ---------- Oyun durumu ----------
let t=0,joy=null,keys={},paused=false,notice='',until=0,serveT=0,parts=[],flys=[],floats=[],hot=0
const p={x:0,z:1.6,y:0,g:null,face:Math.PI,v:0,w:0},ws=[],petP={x:1,z:2,face:0,v:0}
const tray=[0,1].map(o=>Array.from({length:35},(_,i)=>!s.left[o]||!s.left[o].length||s.left[o].includes(i)?-9:-999)),wait=[3.2,3.2].map(()=>bakeT()),rects35=0,slide=[-9,-9],left35=o=>tray[o].reduce((n,x)=>n+(x>-99),0)
const lanes=[{x:.95,q:[],t:0,out:2.75},{x:5,q:[],t:0,out:6.15}],acik=()=>s.own.kasa2?lanes:[lanes[0]];let gone=[],cash1
const QZ=i=>7.35+i*1.12,slotV=i=>[-5.45+(i%6)*.9,1.12+Math.floor(i/24)*Math.min(.13,.9/Math.ceil(stock.length/24||1)),4.6+Math.floor(i%24/6)*.5]
const bagPos=(a,i,l=[])=>{let hh=0;for(let j=i%2;j<i;j+=2)hh+=l[j]?URUN[l[j].k].h:.1;const h=hh*10*Math.min(1,16/Math.max(1,l.length/2)),sd=i%2?.24:-.24,lean=a.v*.0016*h*h,sn=Math.sin(a.face),cs=Math.cos(a.face),fw=.56-lean,sw=Math.sin(t*9)*a.v*.0006*h;return [a.x+sn*fw+cs*(sd+sw),a.y+1.12+h*.1,a.z+cs*fw-sn*(sd+sw)]}
function say(m,d=1.9){notice=m;until=t+d}
function confetti(x,y,z,n){for(let i=0;i<n;i++)parts.push({x,y,z,vx:(Math.random()-.5)*7,vy:3+Math.random()*5,vz:(Math.random()-.5)*7,r:Math.random()*6,l:1.3+Math.random()*.6,c:['#ffc22e','#ffffff','#e4553f','#35a7a0','#8c6bd1'][i%5]});if(parts.length>250)parts.splice(0,parts.length-250)}
function floatT(x,y,z,str){const e=document.createElement('div');e.className='fl';e.textContent=str;e.style.opacity=0;$('#over').append(e);floats.push({x,y,z,e,l:1})}
const fly=(k,a,b,d=.24,h=.9)=>flys.push({k,a,b,t:0,d,h})
let gi=0,crewSeen=false,still=0,crewH=0,ring=null
function guest(i,Q=lanes[0]){
  const queue=Q.q,mq=AR&&AR.musteri(s.ar.mi+queue.length),vip=mq?mq.vip:s.served>3&&(s.served+queue.length+1)%7===0
  const src=vip?Mo.vips[gi++%3]:Mo.guests[gi++%Mo.guests.length],g=Mo.bind(src.clone());g.scale.setScalar(.95+Math.random()*.1);S.add(g)
  const c={g,vip,Q,x:Q.x+(Math.random()-.5)*.12,z:QZ(i),y:0,face:Math.PI,v:0,need:mq?mq.need:s.served+queue.length<3?5:[5,5,10,10,15][Math.floor(Math.random()*(easy()?4:5))],k:-1,say:0,w8:0,got:0};queue.push(c);return c}

function moveTo(a,x,z,sp,dt){const dx=x-a.x,dz=z-a.z,d=hyp(dx,dz);if(d<.06){a.v=0;return true}const l=Math.min(d,sp*dt);a.x+=dx/d*l;a.z+=dz/d*l;a.v=sp;turn(a,Math.atan2(dx,dz),dt);return false}
function turn(a,f,dt){let d=(f-a.face+Math.PI*3)%(Math.PI*2)-Math.PI;a.face+=d*Math.min(1,dt*13)}
const onTray=a=>a.z<-.75&&a.z>-6.3?(Math.abs(a.x)<3.8?0:s.own.donut&&Math.abs(a.x+11.1)<3.8?1:-1):-1
function pick(a,list,max,dt,me){ // tepsiden al
  a.w-=dt;if(a.w>0||list.length>=max)return
  const o=onTray(a);let near=o;if(near<0&&a.z<0)near=Math.abs(a.x)<4.6?0:s.own.donut&&Math.abs(a.x+11.1)<4.6?1:-1;if(near<0)return
  let b=-1,bd=me?reach():1.7;const cx=near?-11.1:0
  for(let i=0;i<35;i++)if(tray[near][i]>-99&&t-slide[near]>1){const [x,z]=Mo.slotAt(i),d=hyp(a.x-x-cx,a.z-z);if(d<bd){bd=d;b=i}}
  if(b<0)return;const [x,z]=Mo.slotAt(b);tray[near][b]=-999;if(!left35(near)){wait[near]=bakeT();s.pan++;s.pans++;s.st.tepsi++;panD.redraw();if(AR);else if(s.pan>=goal())finishLevel();else if(me||s.pan%2===0)say(L('bitti'))}
  const kk=s.bake[near];list.push({k:kk,at:t+.2});if(AR)AR.yaz('t');a.w=me?(easy()?.045:.06):.13;fly(kk,[x+cx,.32,z],()=>bagPos(a,list.length-1,list),.2,1.1)
  if(me){fx(0,1+Math.min(1,list.length*.028));if(list.length===max){say(L('tepsiDolu'));buzz(25)}}}
function drop(a,list,dt,me){if(a.w>0||!list.length||a.z<2.3||Math.abs(a.x+3.2)>2.7)return
  if(stock.length>=stok()){if(me)say(L('yerYok'),.6);return}const b=bagPos(a,list.length-1,list),it=list.pop(),i=stock.length;stock.push({k:it.k,at:t+.26});if(AR)AR.yaz('b');a.w=me?.04:.1;fly(it.k,b,slotV(i),.26,.8);if(me&&i%2)fx(0,.85)}
function sell(c){let j=stock.findLastIndex(e=>e.k===c.k);if(j<0){j=stock.length-1;if(j>=0)c.k=stock[j].k}if(j<0||stock[j].at>t)return false
  const e=stock.splice(j,1)[0];s.frac+=price(e.k)*(c.vip?2:1)*(s.bst.para>0?2:1)*petMul();const g=Math.floor(s.frac+1e-6);s.frac-=g;c.got+=g;if(s.own.kasa){s.cash+=g;src=[c.x,1.2,c.z-.7]}else s.till+=g;s.st.kazan+=g;s.st.sat++;c.need--;if(AR){AR.yaz('s');AR.satildi(c)}c.w8=0;c.k2=e.k;fly(e.k,slotV(j),()=>[c.x+.1,1.25,c.z-.4],.26,1);fx(0,.8,.5);return true}
const bIx=[0,1].map(o=>Math.max(0,menu(o).indexOf(s.bake[o])));const secim=()=>{const u=[...new Set(stock.map(e=>e.k))];return u.length?u[Math.random()*u.length|0]:s.bake[0]}
function leave(c,ok){c.Q.q.shift();c.ok=ok;c.t=0;gone.push(c);c.Q.q.length<8&&guest(8,c.Q)}
function finishLevel(){const l=s.level,r=reward();src=[-3.1,.9,-.1];s.cash+=r;s.gem+=CFG.bolumElmas;s.pan=0;s.level++;s.sezon.p=(s.sezon.p||0)+15;panD.redraw();save();fx(2);buzz([30,40,60]);confetti(gift.position.x,1.2,gift.position.z,120);setTimeout(()=>showWin(l,r),TEST?0:900)}

function update(dt){
  t+=dt;theme(Math.min(1,dt*.9))
  // Oyuncu
  let dx=joy?joy.dx/46:(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),dz=joy?joy.dy/46:(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),m=hyp(dx,dz)
  if(m>.14){const k=Math.min(1,m)*runV();dx/=m;dz/=m;const nx=p.x+dx*k*dt,nz=p.z+dz*k*dt;if(inside(nx,p.z))p.x=nx;if(inside(p.x,nz))p.z=nz;p.v=k;turn(p,Math.atan2(dx,dz),dt)}else p.v=0
  still=p.v?0:still+dt
  for(const a of [p,...ws])a.y=lerp(a.y,onTray(a)>=0?.23:0,Math.min(1,dt*16))
  pick(p,bag,cap(),dt,true);drop(p,bag,dt,true)
  // Çalışanlar (yalnızca işe alınınca)
  const want=s.bst.yardimci>0?[...s.hire,'g']:s.hire
  for(const id of want)if(!ws.some(w=>w.id===id)){const g=Mo.helper(id==='g'?3:id);S.add(g);ws.push({id,x:3.4,z:-1.2-ws.length*.3,y:0,g,face:0,v:0,w:0,bag:[],drop:false});confetti(3.4,1.5,-1.2,14)}
  for(let i=ws.length;i--;)if(!want.includes(ws[i].id)){for(const e of ws[i].bag)if(stock.length<stok())stock.push(e);S.remove(ws[i].g);ws.splice(i,1)}
  ws.forEach((w,n)=>{const mx=wCap(w.id==='g'?3:s.lc[w.id]||1),sp=wSpd(w.id==='g'?3:s.lv[w.id]||1)
    if(w.bag.length>=mx)w.drop=true;if(!w.bag.length)w.drop=false
    const o=s.own.donut&&left35(1)&&(left35(1)>left35(0)||n%2)?1:0
    if(w.drop||(w.bag.length&&!left35(0)&&!(s.own.donut&&left35(1))))moveTo(w,-1-n*.55,3,sp,dt)
    else{if(!w.go||t>w.gt||tray[w.go[0]][w.go[1]]<-99){let b=null,bd=99;for(let i=0;i<35;i++)if(tray[o][i]>-99){const [x,z]=Mo.slotAt(i),d=hyp(x+(o?-11.1:0)-w.x,z-w.z)+(ws.some(q=>q!==w&&q.go&&q.go[0]===o&&q.go[1]===i)?4:0);if(d<bd){bd=d;b=[o,i]}}w.go=b;w.gt=t+5}
      if(w.go){const [x,z]=Mo.slotAt(w.go[1]);moveTo(w,x+(w.go[0]?-11.1:0),z+.35,sp,dt)}else w.v=0}
    pick(w,w.bag,mx,dt);drop(w,w.bag,dt)})
  // Fırınlar: tepsi tamamen boşalınca yenisi kayarak gelir
  for(const o of s.own.donut?[0,1]:[0])if(!left35(o)){wait[o]-=dt;if(wait[o]<=0){const m=menu(o);bIx[o]=(bIx[o]+1)%m.length;s.bake[o]=m[bIx[o]];if(!AR&&s.pans>5&&Math.random()<CFG.altinSans){s.bake[o]=6;say(L('altinCikti',CFG.altinKat),3);fx(2,1.2);confetti(o?-11.1:0,1.5,-3,60)}sign(o);tray[o].fill(t);slide[o]=t;fx(1,.8,.5)}}
  // Hayvan şefi takip eder
  if(petG){const d=hyp(p.x-petP.x,p.z-petP.z),q=petP;if(d>1.95)q.go=true;if(d<1.35)q.go=false;q.s=(q.s||0)+((q.go?Math.min(runV()*1.08,.8+(d-1)*3.4):0)-(q.s||0))*Math.min(1,dt*7)
    if(q.s>.08&&d>.9){const f=Math.atan2(p.x-q.x,p.z-q.z);turn(q,f,dt*.6);q.x+=Math.sin(q.face)*q.s*dt;q.z+=Math.cos(q.face)*q.s*dt}else{q.s=0;if(d>.4)turn(q,Math.atan2(p.x-q.x,p.z-q.z),dt*.25)}
    if(d>14){q.x=p.x+1;q.z=p.z+1}q.v=q.s;q.y=lerp(q.y||0,onTray(q)>=0?.23:0,Math.min(1,dt*14));petG.position.set(q.x,q.y,q.z);petG.rotation.y=q.face}
  // Müşteriler
  const kX=(k,x)=>Math.abs(p.x-x)<1.2&&p.z>2.3,me=kX(0,.95)
  for(const k in s.bst)if(s.bst[k]>0)s.bst[k]=Math.max(0,s.bst[k]-dt)
  if(!AR)gelirTick(dt);balonTick(dt);subeTick(dt)
  acik().forEach((Q,qi)=>{while(Q.q.length<8)guest(Q.q.length,Q)
    Q.q.forEach((c,i)=>{if(moveTo(c,Q.x,QZ(i),i>6?5:2.9,dt))turn(c,Math.PI,dt)})
    const c=Q.q[0];Q.t-=dt;if(!c||c.v)return
    const seller=qi?true:me||cashierOn(),sT=qi?sellT(s.lv.k2||1):Math.min(me?serL(s.serve):9,cashierOn()?sellT(s.own.kasiyer?s.lv.k||1:3):9)
    if(c.k<0)c.k=secim()
    if(seller&&Q.t<=0&&c.need>0&&sell(c))Q.t=sT
    else if(c.need>0&&patience()){c.w8+=dt;if(c.w8>patience()){say(L('sikildi'));baloncuk(c,'kizgin');leave(c,c.got>0);return}}
    if(c.need===0&&Q.t<=0){s.served++;if(c.vip)s.st.vip++;floatT(c.x,2.7,c.z-.5,'+'+nf(c.got)+'$');if(Math.random()<.45)baloncuk(c,'mutlu');fx(1,c.vip?1.25:1.05,.5);if(c.vip)confetti(c.x,2,c.z-.4,26);leave(c,true);Q.t=.45}})
  for(const c of gone){c.t+=dt;c.t<.55?moveTo(c,c.Q.out,8.2,3,dt):moveTo(c,c.Q.out,40,3.1,dt);if(c.z>31){S.remove(c.g);c.dead=1}}gone=gone.filter(c=>!c.dead)
  // Kasa
  if(s.till&&Math.abs(p.x-4.15)<1.5&&p.z>2){const g=s.till;s.till=0;s.cash+=g;src=[4.15,.6,4];floatT(p.x,2.9,p.z,'+'+nf(g)+'$');fx(1);buzz(20);confetti(4,1.4,4,16)}
  // Satın alma alanları
  ring=null
  for(const a of pads)if(padOpen(a)){const on=Math.abs(p.x-a.x)<1.05&&Math.abs(p.z-a.z)<1.05,left=a.c-(a.rep?0:s.paid[a.id]||0);if(!on){a.hold=0;a.miss=0;continue}
    if(still<.12){a.hold=0;continue}if(a.miss)continue
    if(s.cash<left){a.miss=1;say(L('eksik',nf(left-s.cash)),1.6);continue}
    const h=a.hold||0;a.hold=h+dt/CFG.alma;if(Math.floor(h*8)!==Math.floor(a.hold*8))fx(0,.8+a.hold*.9,.7);ring={x:a.x,z:a.z,k:a.hold}
    if(a.hold>=1&&a.rep){s.cash-=left;s.st.gelis++;a.hold=0;ring=null;a.buy();fx(2,1.1);buzz(35);confetti(p.x,2,p.z,40);save()}
    else if(a.hold>=1){s.cash-=left;s.paid[a.id]=a.c;s.own[a.id]=1;ring=null;S.remove(a.m);fx(2);buzz(50);confetti(p.x,2,p.z,90);say(a.id==='temiz'?L('temizOk'):L('acildi',a.n()),2.6);if(a.id==='temiz'){S.remove(junk);addDesk(1)}if(a.id==='donut')addLeft(1);if(a.id==='teras')addRight(1);if(a.id==='kasa2')addKasa2(1);if(a.id==='kasa'){s.cash+=s.till;s.till=0;S.remove(tillD)}pads.forEach(q=>{if(padOpen(q)&&!q.m)padMesh(q)});save()}}
  const cz=!AR&&s.own.temiz&&Math.abs(p.x-4.95)<1.1&&Math.abs(p.z+2.4)<.75;if(cz&&!crewSeen&&still>.12){crewH+=dt/CFG.alma;ring={x:4.95,z:-2.4,k:crewH};if(crewH>=1){crewSeen=true;crewH=0;ring=null;hirePanel()}}else if(!cz||p.v){crewH=0;if(!cz)crewSeen=false}
  for(const a of parts){a.l-=dt;a.vy-=11*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;if(a.y<.04){a.y=.04;a.vx*=.8;a.vz*=.8;a.vy=0}}parts=parts.filter(a=>a.l>0)
  for(const a of flys)a.t+=dt/a.d;flys=flys.filter(a=>a.t<1)
  for(const a of floats){a.l-=dt*.95;a.y+=dt*1.3;if(a.l<=0)a.e.remove()}floats=floats.filter(a=>a.l>0)
  for(const a of pops){a.t=Math.min(1,a.t+dt*1.6);const k=a.t-1;a.o.scale.setScalar(1+2.2*k*k*k+1.2*k*k)}for(let i=pops.length;i--;)if(pops[i].t>=1){pops[i].o.scale.setScalar(1);pops.splice(i,1)}}

// ---------- Akıcı mod: zayıf telefonda ağır ışık, yansıma ve gölgeler kapanır ----------
let hafif=false
function hafifle(kaydet){hafif=true;for(const l of [...fireL,...lampL])l.visible=false;for(const k in M){const m=M[k];if(m.clearcoat)m.clearcoat=0;if(m.normalMap)m.normalMap=null;m.needsUpdate=true}sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;R.shadowMap.type=THREE.PCFShadowMap;if(kaydet)try{localStorage.setItem('iskele-hafif','1')}catch{}}
const lekeM=new THREE.MeshBasicMaterial({map:T.ao,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),leke=new Pool(new THREE.PlaneGeometry(1.5,1.3).rotateX(-Math.PI/2),lekeM,60,false)
let kareN=0

// Yönlendirme: sıradaki adım
function target(){
  const o=left35(0)?0:s.own.donut&&left35(1)?1:-1,here=onTray(p),full=bag.length>=cap()
  if(bag.length&&!full&&here>=0&&left35(here))return[clamp(p.x,(here?-11.1:0)-2.5,(here?-11.1:0)+2.5),-3,L('hDevam')]
  if(bag.length&&stock.length<stok())return[-3.2,3.1,L('hBirak')]
  const af=pads.find(a=>padOpen(a)&&a.id!=='subeG'&&s.cash>=a.c-(a.rep?0:s.paid[a.id]||0));if(af)return[af.x,af.z,L('hAlan',af.n())]
  if(AR){const i=ups.findIndex((u,i)=>s.cash>=costOf(i));if(i>=0&&!bag.length&&!stock.length)return[p.x,p.z,L('hGelistir')]}
  if(!AR&&s.own.temiz&&s.hire.length<crew.length&&s.cash>=hireCost())return[4.95,-2.4,L('hCalisan')]
  if(s.till>=40)return[4.15,2.9,L('hPara')]
  if(stock.length&&!cashierOn())return[.95,3.1,L('hSat')]
  if(s.till)return[4.15,2.9,L('hPara')]
  if(o<0)return[p.x,p.z,L('hBekle')]
  return[o?-11.1:clamp(p.x,-2.5,2.5),-2.6,L('hTopla',L(URUN[s.bake[o]].id).toLocaleLowerCase(dil()))]}

// ---------- Çizim ----------
// ---------- Vitrin sahnesi: profil resimleri, mal varlığı, ziyaret ----------
const S2=new THREE.Scene(),cam2=new THREE.PerspectiveCamera(26,1,.1,220),sun2=new THREE.DirectionalLight('#fff1da',2.7),rim2=new THREE.DirectionalLight('#9cc4ff',1.5)
S2.background=new THREE.Color('#16244c');S2.environment=S.environment;S2.environmentIntensity=.42;sun2.position.set(4,8,6);sun2.castShadow=true;sun2.shadow.mapSize.set(2048,2048);sun2.shadow.normalBias=.03;sun2.shadow.bias=-.0004;rim2.position.set(-6,5,-6);S2.add(sun2,rim2,new THREE.HemisphereLight('#ffffff','#7f86a8',.75))
const kutu=new THREE.Box3(),kM=new THREE.Vector3(),kB=new THREE.Vector3()
function kadraj(g,asp,{up=.42,pay=1.12,kay=0,bas=0}={}){g.updateMatrixWorld(true);kutu.setFromObject(g,true);kutu.getCenter(kM);kutu.getSize(kB);if(bas){kM.y=kutu.max.y-bas*.5;kB.set(bas*.8,bas,bas*.5)}
  const f=Math.tan(cam2.fov*Math.PI/360),R0=Math.hypot(kB.x,kB.z)/2,d=Math.max((kB.y*Math.cos(up)+R0*2*Math.sin(up))*.5/f,(bas?kB.x/2:R0)/(f*asp))*pay+(bas?.3:R0*.6);cam2.aspect=asp;cam2.position.set(kM.x,kM.y+Math.sin(up)*d,kM.z+Math.cos(up)*d);cam2.lookAt(kM);if(kay)cam2.setViewOffset(1000*asp,1000,0,kay*1000,1000*asp,1000);else cam2.clearViewOffset();cam2.updateProjectionMatrix()
  const r=Math.max(1,R0*1.25);Object.assign(sun2.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*8});sun2.position.set(kM.x+r,kM.y+r*2,kM.z+r*1.5);sun2.target=g;sun2.shadow.camera.updateProjectionMatrix()}
function resim(g,w,h,o={}){S2.add(g);S2.background.set(o.zemin||'#1b2c5c');kadraj(g,w/h,o);R.setPixelRatio(1);R.setSize(w,h,false);R.render(S2,cam2);const u=cv.toDataURL('image/jpeg',.86);S2.remove(g);g.traverse(q=>q.geometry&&q.geometry.dispose());R.setPixelRatio(ratio||1);R.setSize(VW,VH,false);if(paused&&!sergi&&ready)try{draw(0)}catch{}return u}
const portre=(w,boy)=>{const g=avatar(w);Mo.animate(g,.001,0,false,0);g.rotation.y=.3;return resim(g,boy?300:132,boy?400:132,boy?{up:.1,pay:1.02}:{bas:.92,up:.06,pay:1})}
const isyeriResmi=()=>{const w=640,h=400,a=cam.aspect,D=camD;R.setPixelRatio(1);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();camD=20;look.set(s.own.teras?1:0,0,.6);cam.position.copy(look).addScaledVector(dir,camD);cam.lookAt(look);R.render(S,cam);const u=cv.toDataURL('image/jpeg',.84);cam.aspect=a;camD=D;cam.updateProjectionMatrix();R.setPixelRatio(ratio||1);R.setSize(VW,VH,false);draw(0);return u}
let sergi=null
function sergiAc(g,o={}){if(sergi)S2.remove(sergi.g);sergi={g,a:o.a??-.62,v:o.don===0?0:.35,o,t:0};g.rotation.y=sergi.a;S2.background.set(o.zemin||'#16244c');S2.add(g);kadraj(g,cam.aspect,{kay:.2,...o});R.setPixelRatio(ratio||1);R.setSize(VW,VH,false)}
function sergiKapat(){if(!sergi)return;S2.remove(sergi.g);sergi.g.traverse(q=>q.geometry&&!q.userData.sakla&&q.geometry.dispose());sergi=null;if(ready)draw(0)}
function drawSergi(dt){sergi.t+=dt;if(!sergi.tut)sergi.a+=sergi.v*dt;sergi.g.rotation.y=sergi.a;const k=Math.min(1,sergi.t*3)-1;sergi.g.scale.setScalar(1+k*k*k*.25);sergi.g.traverse(q=>q.userData.J&&Mo.animate(q,dt,0,false,sergi.t));R.render(S2,cam2)}
// Dükkânın önündeki yüzen otopark: garajdan seçilen iki araç
let park=null
function otopark(){if(park){S.remove(park);park.traverse(q=>q.geometry&&q.geometry.dispose())}park=null;if(AR||!OZELLIK.varlik)return;const l=s.otopark.map(i=>s.varlik.find(q=>q.id===i)).filter(Boolean).slice(0,2);if(!l.length)return;park=otoparkG(l);park.position.set(-4.1,0,10.6);S.add(park)}
function otoparkG(l){const g=new THREE.Group(),k=new Kit();k.box('matte','#59636e',5.6,.22,3.9,0,-.13,0,{r:.08}).box('matte','#f0bd4a',5.7,.1,.1,0,-.05,1.95,{r:.02}).box('matte','#f0bd4a',5.7,.1,.1,0,-.05,-1.95,{r:.02}).box('wood','#c08a58',1.5,.14,1.4,3.3,-.12,0,{r:.03});for(const x of [-2.6,0,2.6])k.box('matte','#ffffff',.07,.02,3.2,x,-.01,0,{r:.005,seg:1});for(const x of [-2.5,2.5])k.cyl('metal','#2b333d',.05,.05,1.5,x,.7,-1.8,{seg:10}).ball('lamp','#fff',.14,x,1.5,-1.8);g.add(k.build());l.forEach((q,i)=>{const c=ciz(q.t,Math.min(4,q.sv),q.kap||'');c.position.set(i?1.3:-1.3,0,0);c.rotation.y=.12;c.scale.setScalar(1.32);g.add(c)});return g}
// Arkadaş ziyareti: dükkânın salt okunur kopyası
function ziyaretG(d,kilik){const g=new THREE.Group(),i=d.isletme||{},own=i.own||[];g.add(Mo.mainDock(),Mo.oven(0,'','#1f6f78'));if(own.includes('donut'))g.add(Mo.leftWing(),Mo.oven(-11.1,'','#a8465e'));if(own.includes('teras'))g.add(Mo.rightWing())
  if(own.includes('temiz')){const q=Mo.desk();q.position.set(4.95,0,-4.5);g.add(q)}else{const q=Mo.trash();q.position.set(4.95,.02,-4.4);g.add(q)}
  const a=avatar(kilik||{});a.position.set(0,0,1.6);g.add(a);for(let j=0;j<Math.min(6,i.calisan||0);j++){const h=Mo.helper(j);h.position.set(-3.2+j*1.3,0,-.4+(j%2)*.7);h.rotation.y=(j%3-1)*.6;g.add(h)}if(own.includes('kasiyer')){const c=Mo.cashier();c.position.set(.95,0,4.1);g.add(c)}
  const L2=(d.otopark||[]).map(x=>(d.varliklar||[]).find(q=>q.id===x)).filter(Boolean);if(L2.length){const q=otoparkG(L2);q.position.set(-4.1,0,10.6);g.add(q)}
  for(let j=0;j<Math.min(3,i.sube||0);j++){const [k,c]=SUBE[j%SUBE.length],q=Mo.stall(k,c,L('b_'+k).toLocaleUpperCase(dil()),SX(j));g.add(q)}
  g.traverse(q=>{if(q.geometry)q.userData.sakla=1});return g}
// İşletme görünümü (premium tema): kar, kiraz çiçeği ya da fener
let yagis=[],fener=null
function isyeriTema(){yagis=[];if(fener)S.remove(fener);fener=null;const k=AR?'':s.koz.isl;if(!k)return;if(k==='isl_fener'){const q=new Kit();for(let i=0;i<14;i++){const x=-6+i*.92,y=3.1-Math.sin(i/13*Math.PI)*.55;q.cyl('matte','#3a2418',.012,.012,.95,x+.45,3.1-Math.sin((i+.5)/13*Math.PI)*.55+.12,3.9,{rz:Math.PI/2,seg:6}).cyl('lamp','#fff',.15,.15,.26,x,y-.08,3.9,{seg:14}).cyl('matte','#c8402f',.16,.16,.05,x,y+.07,3.9,{seg:14}).cyl('matte','#c8402f',.16,.16,.05,x,y-.23,3.9,{seg:14})}for(const x of [-6.1,6.1])q.cyl('wood','#7a4a2c',.07,.09,3.3,x,1.6,3.9,{seg:12});fener=q.build();S.add(fener)}else for(let i=0;i<70;i++)yagis.push({x:Math.random()*22-11,y:Math.random()*8,z:Math.random()*20-9,a:Math.random()*6,h:.5+Math.random()*.6,c:k==='isl_kar'?'#ffffff':i%2?'#f6a9c6':'#fbd3e1'})}
const o0=k=>k===1?.04:0,look=new THREE.Vector3(0,0,1),dir=new THREE.Vector3(0,14.4,11.2).normalize();let camD=20
function draw(dt){
  if(dress)return drawDress(dt)
  const lx=clamp(p.x,s.own.donut?-12:-1.9,s.own.teras?SX(s.sube.length)-3.6:1.9),lz=clamp(p.z,-3.6,3.1)+.6,f=dt?1-Math.exp(-dt*6):1;look.x=lerp(look.x,lx,f);look.z=lerp(look.z,lz,f)
  cam.position.copy(look).addScaledVector(dir,camD);cam.lookAt(look);sun.target.position.copy(look);sun.position.copy(look).addScaledVector(cur.p,1.6);sea.position.x=look.x
  water.uniforms.t.value=t
  if(hafif&&++kareN%6===0)sun.shadow.needsUpdate=true
  const pose=(a,carry)=>{if(a.g.userData.hf!==hafif){a.g.userData.hf=hafif;a.g.traverse(q=>{if(q.isMesh)q.castShadow=!hafif})}if(hafif)leke.put(a.x,(a.y||0)+.03,a.z);a.g.position.set(a.x,a.y||0,a.z);a.g.rotation.y=a.face;Mo.animate(a.g,dt,a.v,carry,t)}
  pose(p,bag.length);for(const w of ws)pose(w,w.bag.length);acik().forEach(Q=>Q.q.forEach(c=>pose(c,c.got>0)));if(cash2)Mo.animate(cash2,dt,0,false,t+2);if(mudur)Mo.animate(mudur,dt,0,false,t+1);subG.forEach(g=>g.userData.n.forEach((m,i)=>Mo.animate(m,dt,0,i>0&&Math.sin(t*.4+i*2)>0,t+i)));gone.forEach(c=>pose(c,c.ok));if(petG)Mo.animatePet(petG,dt,petP.v,t);cash1.visible=!!cashierOn();Mo.animate(cash1,dt,0,false,t);gift.rotation.y=Math.sin(t*1.5)*.15;gift.position.y=.02+Math.abs(Math.sin(t*2.5))*.06*(s.pan/goal()>.7?1.6:.5)
  for(const o of s.own.donut?[0,1]:[0]){const cx=o?-11.1:0;const k=clamp((t-slide[o])/1,0,1),off=-5.6*(1-k)**3;for(let i=0;i<35;i++){if(tray[o][i]<-99)continue;const [x,z]=Mo.slotAt(i);if(z+off>-6.45)foods[s.bake[o]].put(cx+x,o0(s.bake[o])+.29,z+off,s.bake[o]===2?.3:i*1.7,1)}}
  stock.forEach((e,i)=>{if(e.at<=t&&i<240){const a=slotV(i);foods[e.k].put(a[0],a[1]+o0(e.k),a[2],e.k===2?.3:i*2.1,.84)}})
  for(const [a,l] of [[p,bag],...ws.map(w=>[w,w.bag])]){if(!l.length)continue;const sn=Math.sin(a.face),cs=Math.cos(a.face);trays.put(a.x+sn*.56,a.y+1.06,a.z+cs*.56,a.face);l.forEach((e,i)=>{if(e.at<=t&&i<70){const b=bagPos(a,i,l);foods[e.k].put(b[0],b[1],b[2],e.k===2?a.face:i*2.3,[.56,.8,.56])}})}
  gone.concat(acik().map(Q=>Q.q[0]).filter(Boolean)).forEach(c=>{if(c.got&&c.ok!==false)foods[c.k2||0].put(c.x+Math.sin(c.face)*.6,1.17,c.z+Math.cos(c.face)*.6,0,.6)})
  for(const a of flys){const b=typeof a.b==='function'?a.b():a.b,k=a.t;foods[a.k].put(lerp(a.a[0],b[0],k),lerp(a.a[1],b[1],k)+Math.sin(k*Math.PI)*a.h,lerp(a.a[2],b[2],k),k*3,.75,k*6.28)}
  const nb=Math.min(48,Math.ceil(s.till/2));for(let i=0;i<nb;i++)bills.put((s.own.kasa2?2.6:3.2)+(i%3)*.75,.02+Math.floor(i/6)*.1,3.95+Math.floor(i%6/3)*.42,(i*7%5-2)*.04)
  subG.forEach((g,i)=>{const m=Math.min(12,Math.ceil((s.sk[i]||0)/subeInc(i)/12));for(let j=0;j<m;j++)bills.put(SX(i)+5.9+(j%2)*.7,.02+Math.floor(j/4)*.1,-.9+Math.floor(j%4/2)*.42,(j*7%5-2)*.05)})
  for(const a of yagis){a.y-=a.h*dt;a.a+=dt;if(a.y<.05)a.y=8;conf.put(look.x+a.x+Math.sin(a.a)*.4,a.y,a.z,a.a,.8,a.a*.7,a.a*.4,a.c)}
  for(const a of parts)conf.put(a.x,a.y,a.z,a.r+t*3,Math.min(1,a.l*2),a.r+t*7,t*5,a.c)
  const [tx,tz,hint]=target(),d=hyp(tx-p.x,tz-p.z),yw=Math.atan2(tx-p.x,tz-p.z)
  if(d>1.5)for(let i=0,k=.95+(t*1.6%.75);k<d-.3&&i<12;i++,k+=.75)arrows.put(p.x+(tx-p.x)*k/d,.33,p.z+(tz-p.z)*k/d,yw+Math.PI,.78)
  for(const o of [...foods,bills,conf,arrows,trays,leke])o.end()
  for(const m of steam){const u=m.userData,k=((t+u.t)%3.4)/3.4,ch=u.i%2;if(u.i>9&&!s.own.donut){m.visible=false;continue}m.visible=true;const cx=u.i>9?-11.1:0;if(ch){m.position.set(cx-2.7+Math.sin(t+u.i)*.2+k*.7,6.2+k*3,-8.5);m.scale.setScalar(.7+k*1.9);m.material.opacity=.42*(1-k)*Math.min(1,k*6)}else{m.position.set(cx-3+(u.i*1.37%6),.5+k*1.7,-4.6+(u.i*.61%2));m.scale.setScalar(.6+k*1.3);m.material.opacity=.17*(1-k)*Math.min(1,k*5)}}
  if(!hafif)fireL.forEach((l,i)=>l.intensity=i&&!s.own.donut?0:24+Math.sin(t*13+i)*3+Math.sin(t*7.300)*3)
  boats.forEach((b,i)=>{b.position.y=-1.03+Math.sin(t*1.1+i*2)*.07;b.rotation.z=Math.sin(t*.9+i)*.045;b.rotation.x=Math.sin(t*.7+i*3)*.03})
  const od=p.z>2.3&&Math.abs(p.x+3.2)<2.7;if(od!==dropD.on)dropD.redraw(dropD.on=od);const ot=Math.abs(p.x-4.15)<1.5&&p.z>2;if(ot!==tillD.on)tillD.redraw(tillD.on=ot);const os=Math.abs(p.x-.95)<1.2&&p.z>2.3;if(os!==sellD.on)sellD.redraw(sellD.on=os)
  pads.forEach(a=>{if(padOpen(a)){if(!a.m)padMesh(a);drawPad(a);const near=s.cash>=a.c-(a.rep?0:s.paid[a.id]||0);a.m.visible=true;a.m.scale.setScalar(near?1+Math.sin(t*4)*.03:1)}else if(a.m&&a.rep)a.m.visible=false})
  hud(hint);R.render(S,cam)}
// Mağazada karakteri yakından göster
let dress=null,dressA=0
function drawDress(dt){dressA+=dt;p.g.position.set(0,0,.5);p.g.rotation.y=Math.sin(dressA*.9)*.75;Mo.animate(p.g,dt,0,false,dressA);const cd=9.4*Math.max(1,.46/cam.aspect);cam.position.set(0,.55+cd*.3,.5+cd);cam.lookAt(0,-.5,.5);sea.position.x=0;sun.target.position.set(0,0,0);sun.position.copy(cur.p).multiplyScalar(1.6);sun.shadow.needsUpdate=true;for(const o of [...foods,bills,conf,arrows,trays,leke])o.end();const gz=[...lanes[0].q,...lanes[1].q,...gone,...ws].map(c=>c.g).concat(cash1,cash2||[],mudur||[],petG||[],panD),vs=gz.map(g=>g.visible);gz.forEach(g=>g.visible=false);R.render(S,cam);gz.forEach((g,i)=>g.visible=vs[i])}

// ---------- Arayüz ----------
let VW=1,VH=1;const setT=(e,x)=>{if(e.textContent!==x)e.textContent=x},setH=(e,x)=>{if(e._h!==x)e.innerHTML=e._h=x}
function at(e,x,y,z,dy=0){v.set(x,y,z).project(cam);e.style.transform=`translate(${((v.x*.5+.5)*VW).toFixed(1)}px,${((-v.y*.5+.5)*VH+dy).toFixed(1)}px) translate(-50%,-100%)`;return v.x>-1.05&&v.x<1.05&&v.y>-1&&v.y<1}
const E={ln:$('#ln'),lp:$('#lp'),bar:$('#bar i'),cash:$('#cash'),tip:$('#tip'),bag:$('#bag'),ord:$('#ord'),ord2:$('#ord2'),gor:$('#gor'),up:$('#up'),gem:$('#gem'),pet:$('#pet')}
function hud(hint){
  setT(E.ln,L('bolum')+' '+s.level);setT(E.lp,s.pan+'/'+goal());E.bar.style.width=100*(s.pan+(1-left35(0)/35)*(left35(0)?1:0))/goal()+'%'
  setT(E.tip,until>t?notice:hint);const eg=s.gem>=EGG;if(E.pet._c!==eg){E.pet._c=eg;E.pet.innerHTML=I.paw+(eg?'<em>!</em>':'')}
  const gb=s.gorev.some(g=>gorevN(g)>=g.h);if(E.gor._c!==gb){E.gor._c=gb;E.gor.innerHTML=I.list+(gb?'<em>!</em>':'')}
  const can=ups.some((u,i)=>s.cash>=costOf(i));if(E.up._c!==can){E.up._c=can;E.up.innerHTML=I.up+L('gelistir')+'<em'+(can?'':' hidden')+'>!</em>'}
  E.bag.hidden=!bag.length;if(bag.length){const f=bag.length>=cap();setT(E.bag,f?L('dolu'):bag.length+' / '+cap());E.bag.classList.toggle('full',f);at(E.bag,p.x,p.y+Math.max(2.35,1.4+bag.length*.05),p.z,-4)}
  lanes.forEach((Q,qi)=>{const e=qi?E.ord2:E.ord,c=(!qi||s.own.kasa2)&&Q.q[0];e.hidden=!(c&&c.k>=0&&c.need>0&&c.v===0&&at(e,c.x,2.45,c.z,-2));if(!e.hidden){const P=patience();setH(e,'<span>'+food(Math.max(0,c.k))+'×'+c.need+(c.vip?' <b>2x</b>':'')+'</span>'+(P?'<u><i></i></u>':''));if(P){const b=e.querySelector('i'),k=1-c.w8/P;b.style.width=k*100+'%';b.style.background=k<.35?'#d8412f':k<.6?'#e9a83a':'#3f9d5a'}}})
  hudGelir();for(const a of floats){at(a.e,a.x,a.y,a.z);a.e.style.opacity=Math.min(1,a.l*2)}}
const sec=$('section'),art=$('article')
function open(h,mid){joy=null;$('#joy').hidden=true;keys={};paused=!AR||AR.bitti;sec.className=mid?'mid':'';art.dir=dil()==='ar'?'rtl':'ltr';art.innerHTML=h;sec.hidden=false;ortala($('.tabs .on'),$('.tabs'))}
function close(){if(dress){dress=null;$('main').classList.remove('dress');giydir()}sec.hidden=true;paused=!!(AR&&AR.dur);last=performance.now();if(menuDon){menuDon=0;paused=true;Pt.goster()}}
let menuDon=0,Pt={acik:false}
const cash$=()=>'<span class="c">'+I.coin+nf(s.cash)+'</span>',gem$=()=>'<span class="c">'+I.gem+nf(s.gem)+'</span>',BACK=()=>`<button class="big" data-x>${L('don')}</button>`,hd=(t,c)=>`<div class="hd"><h2>${t}</h2><span class="cc">${c}</span></div>`
// Her 10 seviyede bir yıldız dolar ve yeni basamak başlar: sınır yok
const kat=l=>`<span class="lvb">${Array.from({length:10},(_,i)=>`<i class="${i<l%10?'on':''}"></i>`).join('')}</span>`,yil=l=>l>9?`<q>${I.star}${Math.floor(l/10)}</q>`:'',sv=l=>` <em>${L('sv')} ${l}</em>${yil(l)}`,f1=x=>(Math.round(x*100)/100+'').replace('.',dil()==='en'?'.':',')
const etki=(k,l)=>k==='capacity'?capL(l):k==='shoes'?f1(spdL(l)):k==='oven'?f1(bakeL(l)):k==='serve'?f1(1/serL(l)):k==='vitrin'?stokL(l):Math.round(recL(l)*100)
const ok$=(a,b)=>`<s>${a}</s> → ${b}`
function shop(){open(hd(L('gelistir'),cash$())+ups.map((u,i)=>{const l=s[u[0]],c=costOf(i);return `<button class="row" data-i="${i}" ${s.cash<c?'disabled':''}><span class="ic">${I[u[3]]}</span><span><b>${L('u_'+u[0])}${sv(l)}</b><small>${L('d_'+u[0],etki(u[0],l)+' → '+etki(u[0],l+(AR?K.ADIM:1)))}</small>${kat(l)}</span><span class="buy">${I.coin+nf(c)}</span></button>`}).join('')+BACK())}
const seg=(d,a,on)=>`<div class="seg">${a.map((n,i)=>`<button data-${d}="${i}" class="${on===i?'on':''}">${n}</button>`).join('')}</div>`
function settings(){open(`<h2>${L('ayarlar')}</h2><p class="lb">${L('dil')}</p><select data-dl>${DILLER.map((k,i)=>`<option value="${i}" ${k===dil()?'selected':''}>${DILAD[i]}</option>`).join('')}</select><p class="lb">${L('kalite')}</p>${seg('q',[L('oto'),L('akici'),L('yuksek'),'4K'],[0,2,3,1][s.q]||0)}<p class="lb">${L('ses')}</p>${seg('m',[L('acik'),L('kapali')],+s.silent)}${s.noads?`<p class="lb">${L('i_reklamsiz')}: <b>${L('alindi')}</b></p>`:`<button class="big egg" data-b="reklamsiz">${I.noad}${L('i_reklamsiz')} · ${G.fiyatlar.reklamsiz||MAGAZA[0].ornek}</button><p style="margin:8px 0">${L('reklamsizD')}</p>`}<p class="lb">${L('oyuncu')}: <b>${s.ad}</b></p>${G.android?`<button class="ln" data-r="1">${L('geriYukle')}</button><button class="ln" data-r="2">${L('gizlilik')}</button>`:''}${BACK()}`,true)}
let win=null
// Gerçek mal varlığı: nakit + işletme + varlıklar (sunucu ile aynı hesap)
const servet=()=>s.cash+Vr.isletmeDeger(s.own,s.sube)+s.varlik.reduce((t,q)=>t+Vr.deger(q),0)
// Arena maçı: süre dolana kadar oyunu yürütür, bitince sonucu gösterir
async function macTik(dt){if(AR.bitti)return;const sn=AR.sn(),dur=sn<0||sn>=K.SURE;if(dur!==AR.dur){AR.dur=dur;if(dur){if(sn>0){close();fx(2)}paused=true;joy=null;$('#joy').hidden=true}else{paused=false;last=performance.now();fx(1,1.4)}}Pt.macHud(sn);const r=await AR.tik(dt,save);if(r&&!AR.bitti){AR.bitti=r;paused=true;close();paused=true;Pt.macSonuc(r)}}
// Biten maçlar kariyer kaydına işlenir (para vermez; istatistik, başarı ve sezon puanı)
function sonucIsle(){let l=[];try{l=JSON.parse(localStorage.getItem('iskele-sonuclar'))||[];localStorage.removeItem('iskele-sonuclar')}catch{}for(const r of l){const m=s.mac;if(r.tip!=='yerel'&&r.tip!=='antrenman'&&r.tip!=='ozel'){m.n++;m[r.sonuc]++;m.seri=r.sonuc==='g'?m.seri+1:0;m.en=Math.max(m.en,m.seri)}s.gecmis.unshift(r);s.gecmis.length=Math.min(30,s.gecmis.length);s.sezon.p=(s.sezon.p||0)+(r.terk?0:r.tip==='yerel'?5:r.sonuc==='g'?30:15)}if(l.length)save()}
function showWin(l,r){win={r,g:CFG.bolumElmas};open(`<h2>${L('bolumTamam',l)}</h2><p style="margin:0">${L('hediyeAcildi',goalAt(l))}</p><div class="box">${I.gift}</div><div class="rews"><span class="rew">${I.coin}+${nf(r)}</span><span class="rew gm">${I.gem}+${CFG.bolumElmas}</span></div><p style="margin:12px 0 0">${l===5?L('sabir'):L('artik',Math.round((zam()-1)*100))}</p><button class="big adb" data-w>${I.play}${L('ikiOdul')}</button><button class="big" data-x="win">${L('devam')}</button>`,true)}
function hirePanel(){const im=n=>`<span class="ic th"><img src="${THUMB['crew_'+n]||''}" alt=""></span>`,B=(i,u,t)=>{const c=lvCost(i,u);return `<button class="buy" data-h="${i}" data-u="${u}" ${s.cash<c?'disabled':''}>${I.coin+nf(c)}<small>${t}</small></button>`},KIM=['ece','mert','zeynep','can'],
  yeni=(i,n,d,c)=>`<button class="row" data-h="${i}" ${s.cash<c?'disabled':''}>${im(i==='k'?'nermin-kasiyer':KIM[i%4])}<span><b>${n}</b><small>${d}</small></span><span class="buy new">${I.coin+nf(c)}<small>${L('iseAl')}</small></span></button>`,
  kas=(i,n)=>{const l=s.lv[i]||1;return `<div class="row">${im('nermin-kasiyer')}<span><b>${n}${sv(l)}</b><small>${L('satar',f1(1/sellT(l)).slice(0,4)+' → '+f1(1/sellT(l+1)).slice(0,4))}</small>${kat(l)}</span>${B(i,'v',L('hizK'))}</div>`}
  const mc=molaCost(),next=crew.findIndex((c,i)=>!s.hire.includes(i))
  open(hd(L('calisanAl'),cash$())+s.hire.map(i=>{const v=s.lv[i]||1,c=s.lc[i]||1;return `<div class="row w2">${im(KIM[i%4])}<span><b>${crew[i]}</b><small>${L('hizK')} ${L('sv')} ${v}${yil(v)}</small><small>${L('kapK')} ${wCap(c)} → ${wCap(c+1)}${yil(c)}</small></span><span class="bb">${B(i,'v',L('hizK'))}${B(i,'c',L('kapK'))}</span></div>`}).join('')+(next>=0?yeni(next,crew[next],L('k'+next),hireCost()):'')+(s.own.kasiyer?kas('k',L('kasiyerAd')):yeni('k',L('kasiyerAd'),L('kasiyerD'),CFG.kasiyer))+(s.own.kasa2?kas('k2',L('kasiyer2')):'')+`<button class="row" data-mo ${s.cash<mc?'disabled':''}><span class="ic">${I.chef}</span><span><b>${L('mola')}${sv(s.mola)}</b><small>${L('molaD',f1((molaL(s.mola)-1)*100)+' → '+f1((molaL(s.mola+1)-1)*100))}</small>${kat(s.mola)}</span><span class="buy">${I.coin+nf(mc)}</span></button>`+BACK())}
const PETS=['kedi','kopek','marti','kaplumbaga']
function petPanel(){const b=petSel(),e=petBest();open(hd(L('hayvan'),cash$()+gem$())+`<p>${L('hayvanD')}</p>`+Mo.petInfo.map((q,i)=>{const own=s.pets.includes(i),l=s.pl[i]||1,c=petCost(i),x=v=>'x'+v.toFixed(2).replace('.',dil()==='en'?'.':',');return `<div class="row pt w2 ${own?'':'off'}"><span class="ic"><img src="${THUMB['pet_'+PETS[i]]||''}" alt=""></span><span><b>${L('p'+i)}${own?sv(l):''}</b><small>${own?x(petM(i))+' → '+x(petM(i)+.01)+' '+L('kazanc'):x(q[1])+' '+L('kazanc')+', %'+q[2]+' '+L('sans')}</small>${own&&i===e?`<small class="gr">${L('kazancB')}</small>`:''}</span>${own?`<span class="bb"><button class="buy sc" data-sp="${i}" ${i===b?'disabled':''}>${i===b?L('yaninda'):L('yanimaAl')}</button><button class="buy" data-p="${i}" ${s.cash<c?'disabled':''}>${I.coin+nf(c)}<small>${L('gelistir')}</small></button></span>`:''}</div>`}).join('')+`<button class="big egg" data-e ${s.gem<EGG||s.pets.length>3?'disabled':''}>${s.pets.length>3?L('hepsi'):L('yumurta')+' '+I.gem+EGG}</button>`+BACK())}
// ---- Görevler: bitince yenisi gelir ----
const gorevN=g=>Math.min(g.h,s.st[g.t]-g.b)
function gorevYeni(){const T=['sat','tepsi','kazan','vip','gelis'].filter(t=>!s.gorev.some(g=>g.t===t)),t=T[Math.random()*T.length|0],k=1+s.pans/20,h={sat:Math.round(50*k/10)*10,tepsi:Math.min(30,3+Math.floor(s.pans/12)),kazan:Math.max(80,Math.round(s.st.kazan*.12/10)*10),vip:Math.min(12,2+Math.floor(s.pans/25)),gelis:2+Math.min(4,Math.floor(s.pans/30))}[t];s.gorev.push({t,h,b:s.st[t],p:Math.max(40,Math.round(s.st.kazan*.05/10)*10),e:2+(Math.random()<.4?1:0)})}
while(s.gorev.length<3)gorevYeni()
function gorevPanel(){open(hd(L('gorev'),cash$()+gem$())+`<p>${L('gorevD')}</p>`+s.gorev.map((g,i)=>{const n=gorevN(g),ok=n>=g.h;return `<button class="row" data-n="${i}" ${ok?'':'disabled'}><span class="ic">${I[{sat:'bag',tepsi:'oven',kazan:'reg',vip:'star',gelis:'up'}[g.t]]}</span><span><b>${L('g_'+g.t,nf(g.h))}</b><small>${nf(n)} / ${nf(g.h)}</small><span class="pr"><i style="width:${100*n/g.h}%"></i></span></span><span class="buy">${I.coin+nf(g.p)}<small>${I.gem}+${g.e}</small></span></button>`}).join('')+BACK())}
// ---- Şubeler: kendi kendine satar, sen yanına gidince kasası boşalır ----
let subT=0,subF=0,subC=0
function subeTick(dt){if(!s.sube.length)return;if((subT-=dt)<0){subT=.4;subeler()}const m=dt*zam()*petMul()*(s.bst.para>0?2:1),b=curB();s.sube.forEach((l,i)=>{const g=subeInc(i)*m;if(s.own.kasa)subF+=g;else s.sk[i]=(s.sk[i]||0)+g});if(subF>=1){const g=Math.floor(subF);subF-=g;s.cash+=g;src||(src='yok');s.st.kazan+=g}if(b>=0&&s.sk[b]>=1){const g=Math.floor(s.sk[b]);subC-=dt;if(subC<=0){subC=4;s.sk[b]-=g;s.cash+=g;src=[SX(b)+6,.5,-.7];s.st.kazan+=g;floatT(p.x,2.9,p.z,'+'+nf(g)+'$');fx(1)}}}
// ---- Mağaza: gardırop + paketler ----
let tab='outfit',tryOn=null
const has=(k,q)=>(!q[1]&&!q[2])||s.items.includes(k+':'+q[0])
function giydir(w=s.wear){S.remove(p.g);p.g=avatar(w===s.wear?kilik():w);S.add(p.g)}
const kilik=()=>({...s.wear,...(s.koz.kiy?{outfit:s.koz.kiy}:{})})
function market(k=tab){if(k!==tab)tryOn=null;tab=k;const T5=['char','outfit','hat','shoe','gozluk','aks','paket'],nav='<div class="tabs">'+T5.map(q=>`<button data-t="${q}" class="${q===k?'on':''}">${L('s_'+q)}</button>`).join('')+'</div>'
  if(k==='paket'){open(hd(L('magaza'),gem$())+nav+MAGAZA.map(m=>{const own=m.kalici&&s.noads||m.sezon&&Pt.biletVar?.(),b=m.boost||{},ic=['para','hiz','yardimci','kasiyer'].filter(q=>b[q]).map(q=>`<i>${I[TEKLIF.find(z=>z.id===q).ikon]}${b[q]/60} ${L('dk')}</i>`).join('');return `<button class="row ${m.id==='paket_patron'?'hot':''}" data-b="${m.id}" ${own?'disabled':''}><span class="ic">${I[m.ikon]}</span><span><b>${m.id.startsWith('elmas')?L('i_elmas',m.elmas):L('i_'+m.id)}</b>${m.kalici||m.sezon?`<small>${L(m.sezon?'sezonD':'reklamsizD')}</small>`:m.boost?`<span class="inc">${m.elmas?`<i>${I.gem}${m.elmas}</i>`:''}${m.para?`<i>${I.coin}${nf(m.para)}</i>`:''}${ic}</span>`:''}</span><span class="buy tl">${own?L('alindi'):G.fiyatlar[m.id]||m.ornek}</span></button>`}).join('')+BACK());if(dress){dress=null;$('main').classList.remove('dress');giydir()}return}
  const cur=CAT[k].find(q=>q[0]===(tryOn||s.wear[k])),own=has(k,cur),wear=s.wear[k]===cur[0]
  open(nav+'<div class="grid">'+CAT[k].map(q=>`<button data-g="${q[0]}" class="it ${q===cur?'on':''}"><img src="${THUMB[k+'_'+q[0]]||''}" alt=""><b>${L(k!=='hat'&&q[0]==='yok'?'w_bos':'w_'+q[0])}</b><small>${s.wear[k]===q[0]?L('giyili'):has(k,q)?L('giy'):q[2]?I.coin+q[2]:I.gem+q[1]}</small>${q[3]?`<u>${L('hizli',q[3])}</u>`:''}</button>`).join('')+'</div>'+`<div class="two"><button class="big alt" data-x>${L('don')}</button><button class="big ${own?'':'egg'}" data-c ${wear?'disabled':''}>${wear?L('giyili'):own?L('giy'):L('al')+' '+(cur[2]?I.coin+cur[2]:I.gem+cur[1])}</button></div>`)
  sec.className='low';$('main').classList.add('dress');if(!dress)dressA=0;dress={};giydir({...kilik(),[k]:cur[0]});$('#wal').innerHTML=cash$()+gem$()}
// ---- Reklam, teklif, balon ----
let adT=CFG.reklamIlk,adC=0,ofT=CFG.teklifIlk,of=null,ofL='',mute=()=>ac?.suspend(),unmute=()=>ac?.resume()
let izT='';const rekSay=(k,t)=>{const r=s.rek,g=bugun();if(r.gun!==g){r.gun=g;r.gunN=0}r[k]++;r.gunN++;r.son=Date.now();if(t)r.tur[t]=(r.tur[t]||0)+1;save()}
function izle(cb,sonra,tur='diger'){if(!cevrimici()){say(L('netYok'));sonra?sonra():close();return}izT=tur;paused=true;save();mute();G.odullu(ok=>{if(ok&&G.android)rekSay('odul',izT);unmute();last=performance.now();if(ok){adT=Math.max(adT,60);cb()}else say(L('reklamYok'));sonra?sonra():close()})}
let zN=0
function zorunlu(){adC=0;adT=CFG.reklamAra;if(!cevrimici())return;paused=true;joy=null;$('#joy').hidden=true;keys={};save();mute();G.gecis(ok=>{if(ok&&G.android)rekSay('zorunlu');unmute();close();if(ok&&++zN%2===1&&!s.noads&&sec.hidden)reklamKaldir()})}
// Zorunlu reklamdan sonra: reklam kaldırma teklifi (ödüllü reklamlar bundan etkilenmez)
function reklamKaldir(){open(`<div class="box sm">${I.noad}</div><h2>${L('i_reklamsiz')}</h2><p style="margin:6px 0 0">${L('reklamsizD')}</p><button class="big adb" data-b="reklamsiz">${L('al')} ${G.fiyatlar.reklamsiz||MAGAZA[0].ornek}</button><button class="big alt" data-x>${L('vazgec')}</button>`,true)}
function gelirTick(dt){
  if(!s.noads){adT-=dt;if(adT<=0&&!adC&&!CFG.reklamSadeceBolumSonu)adC=CFG.reklamGeri;if(adC){adC-=dt;if(adC<=0)zorunlu()}}else adC=0
  if(of){of.t-=dt;if(of.t<=0){of=null;ofT=CFG.teklifAra}}
  else if((ofT-=dt)<=0){const c=TEKLIF.filter(o=>o.id!==ofL&&!(s.bst[o.id]>0)&&!(o.id==='kasiyer'&&s.own.kasiyer)&&s.pans>0);if(c.length){const o=c[Math.random()*c.length|0];ofL=o.id;of={o,t:CFG.teklifSure};fx(1,1.3,.3)}else ofT=20}}
const ver=o=>{if(o.adet)s.gem+=o.adet;else s.bst[o.id]+=o.sure;fx(2);buzz(40);confetti(p.x,2,p.z,50);save()}
function teklifPanel(){const o=of.o;open(`<div class="box sm">${I[o.ikon]}</div><h2>${L('t_'+o.id)}</h2><p style="margin:6px 0 0">${L('td_'+o.id,o.sure)}</p><button class="big adb" data-o>${I.play}${L('izle')}</button><button class="big alt" data-x>${L('vazgec')}</button>`,true)}
function hudGelir(){
  const o=$('#offer');o.hidden=!of;if(of){setH(o.firstChild,I[of.o.ikon]);setT(o.lastChild,L('t_'+of.o.id));o.style.setProperty('--k',of.t/CFG.teklifSure)}
  const c=$('#adc');c.hidden=!adC;if(adC)setT(c,L('reklam')+' '+Math.ceil(adC))
  setH($('#bst'),['para','hiz','yardimci','kasiyer'].filter(k=>s.bst[k]>0).map(k=>`<span>${I[TEKLIF.find(q=>q.id===k).ikon]}${s.bst[k]>99?Math.ceil(s.bst[k]/60)+' '+L('dk'):Math.ceil(s.bst[k])}</span>`).join(''))
  const r=$('#ring');r.hidden=!ring;if(ring){at(r,ring.x,.1,ring.z,45);r.style.setProperty('--k',ring.k);setT(r.firstChild,Math.max(0,(1-ring.k)*CFG.alma).toFixed(1))}
  for(const b of bub){at(b.e,b.c.x,2.15,b.c.z);b.e.style.transform=b.e.style.transform.replace('translate(-50%,-100%)',b.sag?'translate(18px,-60%)':'translate(calc(-100% - 18px),-60%)');b.e.style.opacity=Math.min(1,b.l*3,(b.L-b.l)*5)}}
let bub=[],bubT=2
function baloncuk(c,k){if(bub.some(b=>b.c===c))return;const e=document.createElement('div');e.className='bub'+(k==='mutlu'?' sag':'');e.textContent=balon(k);e.style.opacity=0;$('#over').append(e);bub.push({c,e,l:2.8,L:2.8,sag:k==='mutlu'})}
function balonTick(dt){for(const b of bub){b.l-=dt;if(b.l<=0||b.c.dead)b.e.remove()}bub=bub.filter(b=>b.l>0&&!b.c.dead)
  if((bubT-=dt)<=0){bubT=2.2+Math.random()*2.4;const a=acik().flatMap(Q=>Q.q.filter((c,i)=>i>0&&i<4&&!bub.some(b=>Math.abs(b.c.z-c.z)<1.3)));if(a.length){const c=a[Math.random()*a.length|0];baloncuk(c,c.vip&&Math.random()<.6?'vip':c.Q.q[0].w8>patience()*.6&&patience()?'kizgin':!stock.length&&Math.random()<.5?'bos':'bekler')}}}
// ---- Cüzdan: para ve elmas simgeleri kaynağından bakiyeye uçar, rakam sayarak artar ----
let src=null,dok=null,ucan=0,azT=0
const cz={cash:{e:'cash',i:'coin',v:s.cash,g:s.cash,b:0},gem:{e:'gem',i:'gem',v:s.gem,g:s.gem,b:0}},az=matchMedia('(prefers-reduced-motion:reduce)')
addEventListener('pointerdown',e=>{dok=[e.clientX,e.clientY]},true)
const ekran=q=>{v.set(...q).project(cam);return[clamp((v.x*.5+.5)*VW,20,VW-20),clamp((-v.y*.5+.5)*VH,70,VH-20)]}
// Para ve elmas kutusu hareket etmez: zıplama efekti bazı telefonlarda kutuyu bir an ekrandan siliyordu
const zipla=()=>{}
// Uçan simgenin hedefi: o an ekranda görünen kutu (menü, giyinme ekranı ya da oyun)
const gor=e=>e&&e.getBoundingClientRect().width>0
function kutuBul(q){const m=$('#pat .pil[data-p='+q.e+']');if(gor(m))return m;if(gor($('#pat')))return null;const w=$('#wal').children[q.e==='gem'?1:0];return gor(w)?w:E[q.e]}
function ucur(q,n,[x,y],hiz=1){
  if(az.matches||!E[q.e].animate){zipla(q,n);return 0}
  const hd=kutuBul(q);if(!hd)return 0;const r=hd.firstElementChild.getBoundingClientRect(),X=r.left+r.width/2,Y=Math.max(-20,r.top+r.height/2),buyuk=n>3
  for(let i=0;i<n&&ucan<40;i++){const o=document.createElement('i');o.className='uc';o.innerHTML=I[q.i];$('#uc').append(o);ucan++
    const a=Math.random()*6.28,R=buyuk?34+Math.random()*52:8,mx=x+Math.cos(a)*R,my=y+Math.sin(a)*R*.8-(buyuk?14:0),kx=(mx+X)/2+(Math.random()-.5)*110,ky=(my+Y)/2,T=(k,l,w)=>`translate(${k}px,${l}px) translate(-50%,-50%) scale(${w})`
    const an=o.animate([{transform:T(x,y,.4),opacity:0,easing:'cubic-bezier(.2,.9,.4,1)'},{transform:T(mx,my,1),opacity:1,offset:buyuk?.32:.18,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:T(kx,ky,.8),opacity:1,offset:.68,easing:'cubic-bezier(.3,.4,.6,1)'},{transform:T(X,Y,.5),opacity:1}],{duration:(buyuk?820:560)*hiz,delay:i*38,fill:'both'})
    const bit=()=>{if(o.bit)return;o.bit=1;o.remove();ucan--;zipla(q,n);if(buyuk&&i%3===0)fx(q.i==='gem'?1:0,q.i==='gem'?1.5+i*.05:1.15+i*.05,.35)};an.onfinish=bit;an.oncancel=bit;setTimeout(bit,2600)}
  return (buyuk?.62:.42)}
function cuzdan(dt){
  azT-=dt
  for(const k of ['cash','gem']){const q=cz[k],el=E[q.e];if(!q.s){el.innerHTML=I[q.i]+'<span></span>';q.s=el.lastChild}
    const d=s[k]-q.g;q.g=s[k]
    if(d>0&&src!=='yok')q.b+=d
    if(d<0){q.v=Math.min(q.v,s[k]);q.w=0}
    if(q.b>0&&(k==='gem'||azT<=0||!Array.isArray(src))){
      const nokta=Array.isArray(src)?ekran(src):paused&&dok?dok:ekran([p.x,1.6,p.z]),kasa=Array.isArray(src)&&src[1]===1.2
      q.w=Math.max(q.w||0,ucur(q,kasa?1:k==='gem'?Math.min(12,3+q.b):Math.min(14,4+Math.ceil(Math.log2(q.b+1))),nokta));q.b=0;if(k==='cash')azT=.24}
    if((q.w=(q.w||0)-dt)<=0&&q.v!==s[k]){const f=s[k]-q.v;q.v=Math.abs(f)<1?s[k]:q.v+f*Math.min(1,dt*7)+Math.sign(f)*.4;if(f>0&&q.v>s[k])q.v=s[k]}
    const yz=nf(Math.round(q.v));setT(q.s,yz);if(Pt.acik&&q.v!==q.son){const m=$('#pat .pil[data-p='+k+'] b');if(m){setT(m,yz)}}q.son=q.v}
  if(azT<=0||src==='yok'||!Array.isArray(src)||cz.cash.b===0)src=null}
// ---- Günlük hediye ve çevrimdışı kazanç ----
const bugun=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function gunluk(){if(s.day===bugun()||!s.pans)return;const y=new Date();y.setDate(y.getDate()-1);const seri=s.day===y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate()?s.streak%7:0;open(`<h2>${L('gunluk')}</h2><p>${L('gunlukD')}</p><div class="days">${GUNLUK.map((g,i)=>`<div class="${i<seri?'done':i===seri?'on':''}"><small>${L('gun')} ${i+1}</small>${g[0]?I.coin:''}${g[1]?I.gem:''}<b>${g[0]&&g[1]?nf(g[0])+'+'+g[1]:g[0]||g[1]}</b></div>`).join('')}</div><button class="big" data-d="${seri}">${L('topla')}</button>`,true)}
let away$=0
function acilis(){const m=Math.min(awayM,CFG.cevrimdisiMaxSaat*60);away$=m>=10?Math.floor(m*(s.hire.length*CFG.cevrimdisiDk*zam()+s.sube.reduce((q,l,i)=>q+subeInc(i)*18,0))):0;if(away$)open(`<h2>${L('cevrimdisi')}</h2><p>${L('cevrimdisiD')}</p><div class="rews"><span class="rew">${I.coin}+${nf(away$)}</span></div><button class="big adb" data-a="2">${I.play}${L('ikiOdul')}</button><button class="big" data-a="1">${L('topla')}</button>`,true);else gunluk()}
function paketVer(id,ok){const m=MAGAZA.find(q=>q.id===id);if(!m)return;if(!ok){say(L('odemeYok'));return}if(m.kalici){if(s.noads)return;s.noads=true;adC=0;if(!sec.hidden&&art.querySelector('[data-b=reklamsiz]'))close()}if(m.sezon)Pt.biletVer();s.alinan+=m.para||0;s.gem+=m.elmas||0;s.cash+=m.para||0;for(const k in m.boost||{})s.bst[k]+=m.boost[k];save();fx(2);buzz(50);say(L('tesekkur'),2.5);if(!sec.hidden&&tab==='paket')market('paket')}
art.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;unlock();const d=b.dataset
  const again=f=>{const y=art.scrollTop;f();art.style.animation='none';art.scrollTop=y}
  if('x'in d){const w=d.x==='win';close();if(w&&!s.noads&&adT<60&&!TEST)zorunlu()}
  else if('w'in d){const r=win;b.disabled=true;izle(()=>{s.cash+=r.r;s.gem+=r.g;fx(2);confetti(p.x,2,p.z,80);save()},0,'bolum')}
  else if('o'in d){const o=of&&of.o;of=null;ofT=CFG.teklifAra;if(o)izle(()=>ver(o),0,o.id)}
  else if(d.a){const n=away$;away$=0;if(d.a==='2')izle(()=>{s.cash+=n*2;fx(1);save()},()=>{close();gunluk()},'cevrimdisi');else{s.cash+=n;fx(1);save();close();gunluk()}}
  else if(d.d){const g=GUNLUK[+d.d];s.day=bugun();s.streak=+d.d+1;s.cash+=g[0];s.gem+=g[1];fx(2);confetti(p.x,2,p.z,60);save();close()}
  else if(d.t){market(d.t);art.style.animation='none'}
  else if(d.b)cevrimici()?G.satinAl(d.b):say(L('netYok'))
  else if(d.g){tryOn=d.g;fx(0,1.2);again(()=>market())}
  else if('c'in d){const q=CAT[tab].find(q=>q[0]===tryOn);if(!q)return;if(!has(tab,q)){if(q[2]?s.cash<q[2]:s.gem<q[1]){if(q[2])return b.textContent=L('eksik',q[2]-s.cash);market('paket');return}q[2]?s.cash-=q[2]:s.gem-=q[1];s.items.push(tab+':'+q[0]);fx(2);buzz(40)}s.wear[tab]=q[0];if(tab==='outfit')delete s.koz.kiy;fx(1);save();again(()=>market())}
  else if(d.r)d.r==='1'?G.geriYukle():G.gizlilik()
  else if('e'in d){s.gem-=EGG;const pool=Mo.petInfo.map((q,i)=>[i,q[2]]).filter(q=>!s.pets.includes(q[0]));let n=Math.random()*pool.reduce((m,q)=>m+q[1],0),k=pool[0][0];for(const q of pool){n-=q[1];if(n<=0){k=q[0];break}}s.pets.push(k);s.pl[k]=1;if(s.pets.length===1)s.pet=k;addPet();fx(2);buzz(40);save();petPanel();art.style.animation='none'}
  else if(d.h){const kas=d.h[0]==='k',i=kas?d.h:+d.h,own=kas?(i==='k'?s.own.kasiyer:1):s.hire.includes(i),c=own?lvCost(i,d.u):kas?CFG.kasiyer:hireCost();if(s.cash<c)return;s.cash-=c;s.st.gelis++;if(own){const q=d.u==='c'?s.lc:s.lv;q[i]=(q[i]||1)+1}else{s.lv[i]=1;kas?s.own.kasiyer=1:(s.hire.push(i),s.lc[i]=1)}fx(2,own?1.15:1);buzz(30);save();again(hirePanel)}
  else if('mo'in d){const c=molaCost();if(s.cash<c)return;s.cash-=c;s.mola++;s.st.gelis++;fx(2,1.15);save();again(hirePanel)}
  else if(d.sp){s.pet=+d.sp;addPet();fx(1,1.2);buzz(20);save();again(petPanel)}
  else if(d.p){const i=+d.p,c=petCost(i),o=petSel();if(s.cash<c)return;s.cash-=c;s.pl[i]=(s.pl[i]||1)+1;s.st.gelis++;if(petSel()!==o)addPet();fx(2,1.15);save();again(petPanel)}
  else if(d.n){const g=s.gorev[+d.n];if(!g||gorevN(g)<g.h)return;s.cash+=g.p;s.gem+=g.e;s.gorev.splice(+d.n,1);gorevYeni();s.sezon.p=(s.sezon.p||0)+5;fx(2);buzz(40);save();again(gorevPanel)}
  else if(d.i){const i=+d.i,c=costOf(i);if(s.cash<c)return;s.cash-=c;if(AR){AR.yaz('g',ups[i][0]);s[ups[i][0]]+=K.ADIM}else s[ups[i][0]]++;s.st.gelis++;fx(2,1.1,.7);buzz(25);save();again(shop)}
  else if(d.q){s.q=[0,3,1,2][+d.q];try{for(const k of ['iskele-hafif','iskele-oran'])localStorage.removeItem(k);localStorage.setItem('iskele-q',s.q)}catch{}save();ready=false;yenile()}else if(d.m){s.silent=d.m==='1';fx(0);save();settings()}}
art.onchange=e=>{if('dl'in e.target.dataset){s.lang=DILLER[+e.target.value];save();ready=false;yenile()}}
sec.onclick=e=>{if(e.target===sec&&!sec.className)close()}
if(AR)$('main').classList.add('arena');if(!OZELLIK.menu||AR)$('#ev').hidden=true;$('#ev').innerHTML=I.ev;$('#ev').onclick=()=>{unlock();save();Pt.ac('ana')};$('#mkt').innerHTML=I.shop;$('#mkt').onclick=()=>{unlock();tryOn=null;market(tab==='paket'?'outfit':tab);art.style.animation=''};E.gem.onclick=()=>{unlock();market('paket');art.style.animation=''};$('#offer').onclick=()=>{unlock();if(of)teklifPanel()};E.gor.onclick=()=>{unlock();gorevPanel();art.style.animation=''};E.pet.onclick=()=>{unlock();petPanel();art.style.animation=''};$('#gear').innerHTML=I.gear;$('#gear').onclick=()=>{unlock();settings()};E.up.onclick=()=>{unlock();shop();art.style.animation=''}
const jy=$('#joy')
cv.onpointerdown=e=>{unlock();if(joy)return;try{cv.setPointerCapture(e.pointerId)}catch{}joy={x:e.clientX,y:e.clientY,dx:0,dy:0,id:e.pointerId};jy.hidden=false;jy.style.left=joy.x+'px';jy.style.top=joy.y+'px';jy.firstChild.style.transform=''}
cv.onpointermove=e=>{if(joy?.id!==e.pointerId)return;joy.dx=e.clientX-joy.x;joy.dy=e.clientY-joy.y;const k=Math.max(1,hyp(joy.dx,joy.dy)/46);jy.firstChild.style.transform=`translate(${joy.dx/k}px,${joy.dy/k}px)`}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(joy?.id===e.pointerId){joy=null;jy.hidden=true}}
addEventListener('keydown',e=>{unlock();keys[e.key.toLowerCase()]=1;if(e.key==='Escape'&&paused&&!$('#ad').hidden&&sec.className!=='mid')close()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
addEventListener('blur',()=>{joy=null;jy.hidden=true;keys={};save()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ac?.suspend()}else{ac?.resume();last=performance.now()}})

// ---------- Çözünürlük: otomatik uyum, yüksek, 4K ----------
let ratio=0,topl=0,say_=0,once=0,dur_=0,oranK=0;try{oranK=localStorage.getItem('iskele-oran')}catch{}
function size(){VW=innerWidth;VH=innerHeight;const L=Math.max(VW,VH),dpr=devicePixelRatio||1,k4=3840/L,mx=R.capabilities.maxTextureSize/L
  if(!ratio||s.q)ratio=Math.min(mx,s.q===2?k4:s.q===1?Math.min(Math.max(dpr,1.5),k4):Math.min(dpr,hafif?1.1:1.75,s.q?9:+oranK||9))
  R.setPixelRatio(ratio);R.setSize(VW,VH,false)
  const sm=s.q===2?4096:s.q===1?3072:hafif?1024:2048;if(sun.shadow.mapSize.x!==sm){sun.shadow.mapSize.set(sm,sm);sun.shadow.map?.dispose();sun.shadow.map=null}
  cam.aspect=VW/VH;cam.updateProjectionMatrix();camD=clamp(9.1/(2*Math.tan(cam.fov*Math.PI/360)*Math.min(cam.aspect,1)),17,30);if(paused&&cash1&&ready)draw(0)}
addEventListener('resize',size)
for(const e of [$('main'),document.documentElement,document.body])e.addEventListener('scroll',()=>{e.scrollLeft=e.scrollTop=0}) // ana ekran hiçbir zaman kaymaz
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();save();setTimeout(yenile,600)}) // ekran kartı belleği dolarsa donmak yerine kaldığı yerden açılır
// Her ~1,5 saniyede ortalama kare süresine bakar: önce çözünürlük, sonra ışık ve gölge azalır. Bir kez azalan geri artmaz (gidip gelme olmaz)
function adapt(ms){if(s.q===1||s.q===2||ms>400||dur_>2)return;topl+=ms;if(++say_<90)return;const o=topl/say_;topl=say_=0
  if(o<=21){once=0;dur_=0;return}if(once&&o>once*.95)dur_++;once=o
  if(ratio>1.01)ratio=Math.max(1,ratio*.8);else if(!hafif){hafifle(1);once=0;dur_=0;size();return}else if(ratio>.72)ratio=Math.max(.7,ratio*.88);else return
  try{localStorage.setItem('iskele-oran',ratio.toFixed(2))}catch{}size()}

let last=0
function frame(n){const ms=n-last,dt=Math.min(.05,ms/1000);last=n;if(sergi)drawSergi(dt);else if(!paused){update(dt);draw(dt);adapt(ms)}else if(dress)draw(dt);if(AR)macTik(dt);cuzdan(dt);requestAnimationFrame(frame)}
const awayM=away()
async function boot(){
  for(const o of [0,1])if(!menu(o).includes(s.bake[o])&&menu(o).length)s.bake[o]=menu(o)[0]
  try{await Promise.race([Promise.all([document.fonts.load('800 20px Baloo','A'),document.fonts.load('800 20px Baloo','İşğ')]),new Promise(r=>setTimeout(r,1500))])}catch{}
  dropD.redraw();tillD.redraw();buildWorld();p.g=avatar(kilik());S.add(p.g);sign(0);if(AR){S.remove(crewD);S.remove(panD);S.remove(gift)}otopark();isyeriTema();cash1=Mo.cashier();cash1.position.set(.95,0,4.1);S.add(cash1)
  for(const a of pads)if(padOpen(a))padMesh(a);if(s.own.kasa)S.remove(tillD)
  if(HAFIF)hafifle();size();theme(1);for(const Q of acik())for(let i=0;i<8;i++)guest(i,Q);update(.001);R.compile(S,cam);draw(0);ready=true;if(!AR){G.alimDinle(paketVer);G.fisDinle(ag);sonucIsle()}Pt=patronKur({s,CFG,I,nf,L,THUMB,G,AR,ag,CAT,cevrimici,resim,portre,isyeriResmi,sergiAc,sergiKapat,get sergi(){return sergi},ciz,ziyaretG,otoparkG,otopark,isyeriTema,kilik,giydir,say,fx,buzz,confetti:()=>confetti(p.x,2,p.z,90),save,unlock,gorevN,gorevPanel,gunluk,settings,fiyat:m=>G.fiyatlar[m]||MAGAZA.find(q=>q.id===m)?.ornek,menuyeDon(f){menuDon=1;Pt.gizle();f()},market(k){tryOn=null;market(k)},duraklat(v){paused=v||!!(AR&&AR.dur);if(!v){last=performance.now();if(!sec.hidden)paused=true}joy=null;$('#joy').hidden=true;keys={}},reklamAyar(r){if(r.ilk>0&&adT===CFG.reklamIlk)adT=r.ilk;if(r.ara>0)CFG.reklamAra=r.ara;CFG.reklamSadeceBolumSonu=!!r.sadeceBolumSonu;if(r.teklifAra>0)CFG.teklifAra=r.teklifAra},hediye(o){s.cash+=o.para||0;s.gem+=o.elmas||0;s.alinan+=o.para||0;save()},servet,izle,TEST});if(AR)Pt.macBasla();else if(!TEST&&OZELLIK.menu)Pt.ac(s.tanit?'ana':'dil');else acilis();if(!TEST&&!AR)veriBaslat(VERI,()=>({ad:s.ad,bolum:s.level,para:Math.floor(s.cash),elmas:s.gem,tepsi:s.pans,musteri:s.served,sube:s.sube.length,calisan:s.hire.length,odul:s.rek.odul,zorunlu:s.rek.zorunlu,gun:s.rek.gun,gunReklam:s.rek.gunN,sonReklam:s.rek.son,tur:s.rek.tur,reklamsiz:s.noads,dil:dil(),yer:G.android?'android':'web'}),g=>{if(s.gr.includes(g.id))return true;if(paused)return false;s.gr=[...s.gr,g.id].slice(-30);s.cash=Math.max(0,s.cash+g.para);s.gem=Math.max(0,s.gem+g.elmas);say(L('hediyeGeldi'),3);fx(2);confetti(p.x,2,p.z,60);save();return true})
  $('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),600)
  if(TEST)window.T={K,hirePanel,market,petPanel,teklifPanel,zorunlu,acilis,ups,teklif(i){of={o:TEKLIF[i],t:14}},reklamSay(){adC=4},baloncuk,s,p,bag,step(n,dt=1/60){for(let i=0;i<n;i++)if(!paused)update(dt)},draw,close,Pt,otopark,isyeriTema,servet,sergiAc,sergiKapat,drawSergi,avatar,portre,isyeriResmi,AR,macTik,finishLevel,get keys(){return keys},shop,settings,size,info:R.info,target,q:()=>lanes[0].q,lanes,gorevPanel,pads,get stock(){return stock},ws,tray,cuzdan,kaynak(q){src=q},petP,addPet,get petG(){return petG},snap(){look.x=p.x;for(let i=0;i<30;i++)theme(.5);draw(0)},get paused(){return paused}}
  else{last=performance.now();requestAnimationFrame(frame)}}
boot()

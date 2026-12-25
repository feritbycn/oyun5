import {THREE,M,Kit} from '../src/gfx.js'
import * as W from '../src/wardrobe.js'
import * as Mo from '../src/models.js'
import * as Mal from '../src/mal.js'
import {FOOD} from '../src/foods.js'
import {animate} from '../src/models.js'
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;document.body.append(R.domElement)
const S=new THREE.Scene(),e=new THREE.Scene();e.background=new THREE.Color('#b9c6d2');for(const [x,y,z,a,b,p] of [[6,9,6,7,7,8],[-9,6,4,3,9,4],[0,3,-9,9,4,3]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(a,b),new THREE.MeshBasicMaterial({color:new THREE.Color(p,p,p),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
S.environment=new THREE.PMREMGenerator(R).fromScene(e,.04).texture;S.environmentIntensity=.42
const l=new THREE.DirectionalLight('#fff4e2',2.7);l.position.set(3,6,5);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.02;Object.assign(l.shadow.camera,{left:-2,right:2,top:3,bottom:-2});const rim=new THREE.DirectionalLight('#bfe4ff',1.4);rim.position.set(-4,4,-4);S.add(l,rim,new THREE.HemisphereLight('#ffffff','#a8937c',.7))
const cam=new THREE.PerspectiveCamera(24,1,.1,60);let cur
function make(kind,id){
  const base={char:'usta',outfit:'klasik',hat:'toque',shoe:'siyah'}
  if(kind==='char'){const g=W.avatar({...base,char:id,hat:id==='usta'?'toque':'yok',outfit:{elif:'kot',kaan:'esofman',defne:'kapsonlu',dede:'kazak',panda:'klasik',tilki:'takim',robo:'klasik'}[id]||'klasik',shoe:{kaan:'kosu',elif:'beyaz',defne:'bilekli',tilki:'loafer'}[id]||'siyah'});animate(g,.001,0,false,0);g.rotation.y=.35;return g}
  if(kind==='outfit'){const g=W.avatar({...base,outfit:id,hat:id==='klasik'||id==='altin'?'toque':'yok',char:id==='astro'?'kaan':'usta',shoe:{takim:'loafer',smokin:'loafer',esofman:'kosu',kot:'beyaz',kapsonlu:'bilekli',kazak:'bot',astro:'beyaz'}[id]||'siyah'});animate(g,.001,0,false,0);g.rotation.y=.35;return g}
  if(kind==='combo'){const g=W.avatar(id);animate(g,.001,0,false,0);g.rotation.y=.35;return g}
  if(kind==='hat'){const k=new Kit();if(id==='yok')k.tor('gloss','#c9bda9',.2,.03,0,0,0).box('gloss','#c9bda9',.4,.05,.05,0,0,0,{rz:.785,r:.02});else W.hat(k,id);const g=k.build();g.rotation.y=.5;return g}
  if(kind==='shoe'){const k=new Kit();W.shoe(k,id,-.12,0,0);W.shoe(k,id,.12,0,.06);const g=k.build();g.rotation.y=.75;return g}
  if(kind==='gozluk'||kind==='aks'){const k=new Kit();if(kind==='gozluk'||id==='yok'){if(id==='yok')k.tor('gloss','#c9bda9',.2,.03,0,0,0).box('gloss','#c9bda9',.4,.05,.05,0,0,0,{rz:.785,r:.02});else{W.gozluk(k,id,0)}const g=k.build();g.rotation.y=.4;return g}const g=W.avatar({char:'usta',outfit:'klasik',hat:'yok',shoe:'siyah',aks:id});animate(g,.001,0,false,0);g.rotation.y=/saat/.test(id)?-1.05:.15;return g}
  if(kind==='food'){const m=new THREE.Mesh(FOOD[id](),id===6?M.metal:id?M.icing:M.food);m.castShadow=m.receiveShadow=true;const g=new THREE.Group();g.add(m);return g}
  if(kind==='mal'){const g=Mal.ciz(id[0],id[1],id[2]);g.rotation.y=-.62;const q=new THREE.Group();q.add(g);return q}
  if(kind==='hazir')return id
  if(kind==='pet'){const g=Mo.pet(id);Mo.animatePet(g,.001,0,0);g.rotation.y=.6;return g}
  if(kind==='crew'){const g=id===4?Mo.cashier():Mo.helper(id);animate(g,.001,0,false,0);g.rotation.y=.35;return g}}
window.shot=(kind,id,w,h)=>{if(cur)S.remove(cur);cur=make(kind,id);S.add(cur);cur.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(cur,true),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());R.setPixelRatio(1);R.setSize(w,h);cam.aspect=w/h;const f=Math.tan(cam.fov*Math.PI/360),up=kind==='mal'?.5:kind==='food'?.85:kind==='hat'||kind==='shoe'?.42:.16,d=Math.max((z.y*Math.cos(up)+z.z*Math.sin(up))*.5/f,Math.hypot(z.x,z.z*.5)*.5/(f*cam.aspect))*1.13+z.z*.5;cam.position.set(c.x,c.y+Math.sin(up)*d,c.z+Math.cos(up)*d);cam.lookAt(c);cam.updateProjectionMatrix();R.setClearColor(0,0);R.render(S,cam);return R.domElement.toDataURL('image/png')}
window.pett=(id,v,n)=>{const g=Mo.pet(id);let t=0;for(let i=0;i<n;i++){t+=1/60;Mo.animatePet(g,1/60,v,t)}return g};window.shotPet=(id,v,n,w,h,ry)=>{const g=pett(id,v,n);window.__g=g;g.rotation.y=ry;return shot('hazir',g,w,h)};window.CAT=W.CAT;window.OK=1

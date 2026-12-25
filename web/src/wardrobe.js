// Gardırop: karakterler, kıyafetler, şapkalar, ayakkabılar.
// Yeni eşya eklemek için: aşağıdaki listeye bir satır + ilgili çizim fonksiyonuna bir dal ekle, sonra `npm run gorsel`.
import {THREE,Kit,rnd,sg} from './gfx.js'
const PI=Math.PI,S='skin'
// [id, elmas, (varsa) $ fiyatı] — adlar i18n.js içinde  w_<id>
export const CAT={
  char:[['usta',0],['elif',60],['kaan',60],['defne',90],['dede',90],['panda',180],['tilki',180],['robo',260]],
  outfit:[['klasik',0],['kot',0,250],['kapsonlu',40],['esofman',50],['denizci',60],['kazak',70],['takim',110],['smokin',140],['altin',180],['astro',240]],
  hat:[['toque',0],['yok',0],['kep',0,150],['bere',25],['hasir',30],['kulaklik',50],['fotr',60],['kurabiyesapka',80],['tac',150]],
  shoe:[['siyah',0,0,0],['beyaz',0,180,2],['bilekli',30,0,3],['kosu',50,0,5],['bot',40,0,3],['loafer',60,0,4],['paten',120,0,8],['altinayak',160,0,10]], // son sayı: % hız
  gozluk:[['yok',0],['yuvarlak',0,200],['gunes',45],['yildiz',80],['kalp',80],['dalgic',120],['altingoz',170]],
  aks:[['yok',0],['saat',0,300],['papyon',40],['kolye',90],['altinsaat',150],['madalya',130]]}
const CH={
  usta:{skin:'#f0bd97',hair:'#4a2a1a',stache:1},
  elif:{skin:'#e8b48c',hair:'#2b1812',long:1,lash:1},
  kaan:{skin:'#8a5637',hair:'#17120f',spiky:1},
  defne:{skin:'#f6d2b5',hair:'#c2502a',curly:1,lash:1,freckle:1},
  dede:{skin:'#f0c4a4',hair:'#e9e9ea',beard:1,glasses:1},
  panda:{skin:'#2b2b30',face:'#fafafa',hair:'#2b2b30',kind:'panda'},
  tilki:{skin:'#e27a2c',face:'#e27a2c',hair:'#b9541a',kind:'fox'},
  robo:{skin:'#c3ccd6',face:'#dfe5ec',hair:'#8793a0',kind:'robot'}}
const prof=[[0,.8],[.2,.8],[.235,.9],[.215,1.03],[.25,1.2],[.235,1.32],[.15,1.4],[.085,1.43]]
const R=y=>{for(let i=1;i<prof.length;i++)if(y<=prof[i][1]&&prof[i][1]>prof[i-1][1]){const a=prof[i-1],b=prof[i];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return .09}
const lathe=(pts,seg=30)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),sg(seg,8)),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,sg(6,2),sg(14,6))
const Z=(x,y,e=.004)=>{const r=R(y);return Math.sqrt(Math.max(0,1-(x/r)**2))*r*.74+e}        // gövde ön yüzeyi
const band=(k,m,c,y,h,e=.006)=>{const n=4,p=[];for(let i=0;i<=n;i++)p.push([R(y+h*i/n)+e,y+h*i/n]);k.add(m,lathe(p),c,0,0,0,{s:[1,1,.75]})}
const btn=(k,c,x,y,m='metal')=>k.ball(m,c,.016,x,y,Z(x,y)+.004,{seg:10})
// ön yüze oturan üçgen/dörtgen yama
const patch=(k,m,c,pts,e=.008)=>{const g=new THREE.BufferGeometry(),v=[],n=6,[a,b,d,f]=pts;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const P=(s,t)=>{const x=(a[0]*(1-s)+b[0]*s)*(1-t)+(f[0]*(1-s)+d[0]*s)*t,y=(a[1]*(1-s)+b[1]*s)*(1-t)+(f[1]*(1-s)+d[1]*s)*t;return[x,y,Z(x,y,e)]},s=i/n,t=j/n,s1=(i+1)/n,t1=(j+1)/n;v.push(...P(s,t),...P(s1,t),...P(s1,t1),...P(s,t),...P(s1,t1),...P(s,t1))}
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();const q=g.attributes.normal;let z=0;for(let i=0;i<q.count;i++)z+=q.getZ(i);if(z<0){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let j=0;j<3;j++){const h=p[i+j];p[i+j]=p[i+3+j];p[i+3+j]=h}g.computeVertexNormals()}k.add(m,g,c)}
const lapels=(k,c,sh,m)=>{patch(k,S,sh,[[-.075,1.39],[.075,1.39],[.012,1.02],[-.012,1.02]],.006);for(const i of [-1,1])patch(k,m,c,[[i*.075,1.39],[i*.15,1.33],[i*.05,1.12],[i*.01,1.02]],.014)}

// ---- Kıyafetler: gövde rengi, kol, pantolon + ayrıntı ----
const OUT={
  klasik:{top:'#ffffff',bot:'#3a4356',cuff:'#e4e9f1',d:k=>{apron(k,'#c8402f','#fff');for(const i of [-1,1])for(const y of [1.2,1.29])btn(k,'#c9973f',i*.07,y);scarf(k,'#c8402f')}},
  kot:{top:'#f4efe4',bot:'#3c5f8f',short:1,d:k=>{band(k,S,'#3c5f8f',.8,.24,.012);patch(k,S,'#3c5f8f',[[-.12,1.27],[.12,1.27],[.13,1.03],[-.13,1.03]],.012);patch(k,S,'#4d73a6',[[-.065,1.2],[.065,1.2],[.06,1.1],[-.06,1.1]],.02);for(const i of [-1,1]){patch(k,S,'#3c5f8f',[[i*.09,1.385],[i*.125,1.375],[i*.12,1.25],[i*.08,1.25]],.013);btn(k,'#e0b050',i*.1,1.25)}}},
  kapsonlu:{top:'#e2a02c',bot:'#33363d',cuff:'#c4841a',d:k=>{k.tor(S,'#c98a1f',.13,.055,0,1.4,-.03,{rx:PI/2+.25,s:[1.05,1,1]}).ball(S,'#d59423',.15,0,1.33,-.17,{s:[1,1,.55]});patch(k,S,'#cf9022',[[-.09,1.02],[.09,1.02],[.13,.9],[-.13,.9]],.02);for(const i of [-1,1])k.cyl(S,'#fff7e6',.008,.008,.16,i*.045,1.27,Z(.045,1.27)+.012,{seg:6}).ball(S,'#fff7e6',.013,i*.045,1.19,Z(.045,1.19)+.012,{seg:6});band(k,S,'#c4841a',.8,.05,.012)}},
  esofman:{top:'#17457a',bot:'#17457a',cuff:'#ffffff',legstripe:'#ffffff',armstripe:'#ffffff',d:k=>{patch(k,S,'#ffffff',[[-.01,1.38],[.01,1.38],[.01,.82],[-.01,.82]],.012);band(k,S,'#e4502f',1.17,.055,.007);band(k,S,'#ffffff',1.235,.018,.008);k.cyl(S,'#17457a',.1,.115,.08,0,1.435,0)}},
  denizci:{top:'#ffffff',bot:'#22345c',cuff:'#22345c',d:k=>{for(let y=.9;y<1.31;y+=.075)band(k,S,'#22345c',y,.032,.005);for(const i of [-1,1])patch(k,S,'#22345c',[[i*.05,1.41],[i*.17,1.35],[i*.1,1.24],[i*.005,1.2]],.014);k.box(S,'#d8412f',.05,.13,.03,-.02,1.14,Z(0,1.14)+.02,{r:.012,rz:.15}).box(S,'#d8412f',.05,.13,.03,.025,1.14,Z(0,1.14)+.02,{r:.012,rz:-.2}).ball(S,'#d8412f',.032,0,1.205,Z(0,1.2)+.02)}},
  kazak:{top:'#a92f3a',bot:'#4a4038',cuff:'#f5ecdc',d:k=>{band(k,S,'#f5ecdc',1.06,.02);band(k,S,'#f5ecdc',1.24,.02);for(let i=0;i<18;i++){const a=i/18*2*PI,y=1.115+(i%2)*.07,r=R(y)+.004;k.ball(S,'#f5ecdc',.017,Math.sin(a)*r,y,Math.cos(a)*r*.75,{seg:8})}band(k,S,'#8d2530',.8,.06,.012);k.tor(S,'#2f7d6b',.125,.05,0,1.42,0,{rx:PI/2,s:[1,.95,1]}).box(S,'#2f7d6b',.09,.26,.035,.08,1.28,Z(.08,1.25)+.02,{r:.015,rz:.08}).box(S,'#f5ecdc',.094,.03,.038,.09,1.19,Z(.08,1.2)+.02,{r:.01,rz:.08})}},
  takim:{top:'#2e4a78',bot:'#2e4a78',cuff:'#ffffff',d:k=>{lapels(k,'#243c63','#ffffff',S);patch(k,S,'#b8322c',[[-.026,1.36],[.026,1.36],[.03,1.1],[-.03,1.1]],.018);k.ball(S,'#b8322c',.026,0,1.375,Z(0,1.37)+.012);btn(k,'#1b2c49',0,.98,S);btn(k,'#1b2c49',0,.91,S);patch(k,S,'#ffffff',[[.12,1.225],[.17,1.225],[.17,1.2],[.12,1.2]],.012);tail(k,'#2e4a78')}},
  smokin:{top:'#17181d',bot:'#17181d',cuff:'#ffffff',d:k=>{lapels(k,'#3a3d48','#ffffff','gloss');for(const i of [-1,1])k.cyl('gloss','#8f1d2c',.012,.05,.075,i*.042,1.385,Z(0,1.38)+.03,{rz:i*PI/2,seg:10,s:[1,1,.55]});k.ball('gloss','#6f1522',.02,0,1.385,Z(0,1.38)+.035);for(const y of [1.27,1.19])k.ball(S,'#17181d',.01,0,y,Z(0,y)+.012,{seg:8});btn(k,'#3a3d48',0,.98,'gloss');patch(k,S,'#ffffff',[[.115,1.24],[.17,1.24],[.17,1.2],[.115,1.2]],.012);tail(k,'#17181d')}},
  altin:{top:'#1d1d23',bot:'#1d1d23',cuff:'#e3b04b',d:k=>{apron(k,'#26262e','#e3b04b');k.tor('metal','#f0c060',.236,.014,0,1.03,0,{rx:PI/2,s:[1,.79,1],seg:36});for(const i of [-1,1])for(const y of [1.11,1.2,1.29])btn(k,'#f5c75a',i*.08,y);for(const i of [-1,1])patch(k,'metal','#e3b04b',[[i*.03,1.405],[i*.1,1.395],[i*.095,1.375],[i*.025,1.38]],.014);scarf(k,'#e3b04b')}},
  sampiyon:{top:'#1a2a55',bot:'#141d3a',cuff:'#f0bd4a',d:k=>{lapels(k,'#f0bd4a','#ffffff','metal');patch(k,'metal','#f0bd4a',[[-.02,1.36],[.02,1.36],[.024,1.12],[-.024,1.12]],.018);for(const y of [1.06,.98,.9])btn(k,'#ffd772',0,y);k.tor('metal','#f0bd4a',.236,.014,0,.86,0,{rx:PI/2,s:[1,.79,1],seg:36});for(const i of [-1,1])k.ball('metal','#f0bd4a',.075,i*.235,1.375,0,{s:[1.15,.45,1.1]});k.add(S,cap(.17,.42),'#8f1d3c',0,1.02,-.17,{s:[1.25,1,.35]});tail(k,'#1a2a55')}},
  astro:{top:'#f3f5f8',bot:'#f3f5f8',cuff:'#f07f2e',glove:'#f07f2e',fat:1,d:k=>{k.tor('metal','#b8c2cd',.14,.035,0,1.425,0,{rx:PI/2});k.box('gloss','#d9e0e8',.24,.17,.06,0,1.15,Z(0,1.15)+.015,{r:.02});k.box('fire','#58e0d0',.07,.035,.02,-.05,1.18,Z(0,1.15)+.05,{r:.008,seg:1}).ball('gloss','#e4502f',.016,.03,1.18,Z(0,1.15)+.048).ball('gloss','#ffc93c',.016,.075,1.18,Z(0,1.15)+.048).box('gloss','#8793a0',.16,.018,.02,0,1.12,Z(0,1.15)+.048,{r:.005,seg:1});band(k,S,'#f07f2e',.93,.03,.012);k.box('gloss','#dfe5ec',.32,.42,.15,0,1.18,-.25,{r:.05});for(const i of [-1,1])k.cyl('gloss','#f07f2e',.055,.055,.34,i*.09,1.2,-.33,{seg:16})}}}
const apron=(k,c,p)=>{k.add(S,lathe([[.235,.62],[.262,.8],[.258,.92],[.232,1.04],[.25,1.13]],28),c,0,0,.004,{s:[1,1,.78]}).box(S,c,.27,.2,.03,0,1.18,.183,{r:.015,rx:-.05}).box(S,p,.15,.075,.018,0,.98,.2,{r:.018})}
const scarf=(k,c)=>k.tor(S,c,.105,.034,0,1.425,0,{rx:PI/2,s:[1,1,.9]}).box(S,c,.07,.1,.03,0,1.365,.145,{r:.015,rz:.3})
const tail=(k,c)=>k.add(S,lathe([[.232,.72],[.236,.82],[.238,.9]],28),c,0,0,0,{s:[1,1,.76]})

// ---- Şapkalar (kafa merkezi y=0) ----
export function hat(k,id,hy=0){
  if(id==='toque'){k.cyl(S,'#ffffff',.232,.225,.13,0,hy+.21,-.01).cyl(S,'#dfe6ee',.236,.236,.025,0,hy+.155,-.01);for(let i=0;i<7;i++){const a=i/7*6.283;k.ball(S,'#fbfcff',.125,Math.cos(a)*.15,hy+.37,Math.sin(a)*.15-.01,{seg:14})}k.ball(S,'#ffffff',.17,0,hy+.42,-.01,{s:[1,.8,1]})}
  if(id==='kep'){k.add(S,new THREE.SphereGeometry(.268,28,12,0,6.283,0,PI*.47),'#d8412f',0,hy+.05,-.005,{rx:-.08});k.cyl(S,'#b5301f',.2,.2,.022,0,hy+.085,.2,{rx:.14,s:[1.02,1,.95],seg:30}).ball(S,'#ffffff',.022,0,hy+.315,-.03,{seg:10}).cyl(S,'#ffffff',.075,.075,.012,0,hy+.19,.238,{rx:PI/2-.5,seg:24}).ball(S,'#8a4a24',.02,-.02,hy+.2,.243,{seg:8}).ball(S,'#8a4a24',.016,.025,hy+.18,.25,{seg:8})}
  if(id==='bere'){k.add(S,new THREE.SphereGeometry(.272,28,14,0,6.283,0,PI*.5),'#2f7d6b',0,hy+.06,-.01,{s:[1,1.12,1]});k.tor(S,'#e9dcc3',.258,.04,0,hy+.08,-.01,{rx:PI/2});for(let i=0;i<18;i++){const a=i/18*6.283;k.ball(S,'#f6ecd9',.024,Math.cos(a)*.272,hy+.085,Math.sin(a)*.272-.01,{seg:7,seg2:5,s:[1,1.6,1]})}for(let i=0;i<12;i++){const a=i*2.4,y=1-i/6;k.ball(S,'#f6ecd9',.035,Math.cos(a)*Math.sqrt(1-Math.min(1,y*y))*.045,hy+.4+y*.045,Math.sin(a)*Math.sqrt(1-Math.min(1,y*y))*.045-.01,{seg:8})}}
  if(id==='hasir'){k.cyl(S,'#e8cf9a',.42,.44,.025,0,hy+.13,-.02,{seg:36}).cyl(S,'#edd7a7',.2,.25,.18,0,hy+.22,-.02,{seg:30}).cyl(S,'#1f7f86',.249,.255,.055,0,hy+.165,-.02,{seg:30});for(const r of [.3,.36,.42])k.tor(S,'#d3b57b',r,.006,0,hy+.146,-.02,{rx:PI/2,seg:40,seg2:5});k.ball(S,'#f4a3b5',.04,.2,hy+.18,.15,{s:[1,1,.6]}).ball(S,'#ffd257',.018,.215,hy+.18,.17)}
  if(id==='kulaklik'){k.tor('gloss','#1f2a36',.268,.026,0,hy+.02,-.01,{arc:PI,seg:36});for(const i of [-1,1])k.cyl('gloss','#e4502f',.095,.095,.06,i*.255,hy-.02,-.01,{rz:PI/2,seg:26}).tor('gloss','#1f2a36',.08,.03,i*.235,hy-.02,-.01,{ry:PI/2}).cyl('metal','#e9edf2',.045,.045,.012,i*.29,hy-.02,-.01,{rz:PI/2,seg:20})}
  if(id==='fotr'){k.cyl(S,'#4a3b34',.36,.37,.022,0,hy+.135,-.01,{seg:36,s:[.95,1,1.08]}).cyl(S,'#54443b',.195,.245,.2,0,hy+.235,-.01,{seg:30,s:[.95,1,1.05]}).cyl(S,'#1c1716',.247,.25,.05,0,hy+.17,-.01,{seg:30,s:[.955,1,1.055]}).ball(S,'#453730',.1,0,hy+.345,-.01,{s:[.55,.25,1.5]}).box(S,'#d8412f',.02,.12,.05,.232,hy+.23,.03,{r:.008,rx:.3})}
  if(id==='kurabiyesapka'){k.cyl(S,'#c98a44',.3,.31,.05,0,hy+.17,0,{seg:36}).add(S,new THREE.SphereGeometry(.3,30,12,0,6.283,0,PI/2),'#d99a4e',0,hy+.19,0,{s:[1,.62,1]});for(let i=0;i<13;i++){const a=i*2.4,r=.05+i*.018,y=Math.sqrt(Math.max(0,1-(r/.3)**2))*.186;k.ball(S,'#3b1c10',.03,Math.cos(a)*r,hy+.19+y,Math.sin(a)*r,{seg:9,s:[1,.65,1]})}}
  if(id==='tac'){k.cyl('metal','#f3bf45',.225,.2,.1,0,hy+.24,-.01,{seg:30}).tor('metal','#ffd772',.205,.018,0,hy+.195,-.01,{rx:PI/2}).cyl(S,'#8f1d3c',.19,.19,.09,0,hy+.24,-.01);for(let i=0;i<7;i++){const a=i/7*6.283+.45,c=Math.cos(a),z=Math.sin(a);k.cyl('metal','#f3bf45',0,.06,.15,c*.205,hy+.35,z*.205-.01,{seg:4}).ball('gloss',['#e4405f','#34b3c0','#4aa35b'][i%3],.026,c*.21,hy+.435,z*.21-.01,{seg:10}).ball('gloss',['#34b3c0','#e4405f'][i%2],.022,c*.226,hy+.235,z*.226-.01,{seg:10})}}
}
// ---- Ayakkabılar (bilek ekseni 0,0) ----
export function shoe(k,id,x=0,y=0,z=0){
  const up=(c,m=S)=>k.box(m,c,.155,.1,.27,x,y-.365,z+.045,{r:.046}),sole=(c,h=.03,w=.165,l=.285)=>k.box(S,c,w,h,l,x,y-.42+h/2,z+.047,{r:Math.min(.014,h/2.1)}),lace=c=>{for(let i=0;i<3;i++)k.box(S,c,.075,.01,.014,x,y-.316-i*.003,z+.06+i*.034,{r:.004,seg:1,rx:.15})},ank=(c,h=.1,m=S)=>k.cyl(m,c,.097,.094,h,x,y-.29+h/2-.03,z,{seg:24})
  if(id==='siyah'){up('#2a2422');sole('#15120f')}
  if(id==='beyaz'){up('#fbfbfa');sole('#ffffff',.045);k.box(S,'#2f8a56',.158,.03,.05,x,y-.355,z-.07,{r:.01});for(const i of [-1,1])k.box(S,'#c9d3dc',.006,.04,.09,x+i*.078,y-.36,z+.04,{r:.002,seg:1,rx:-.5});lace('#d7dde3')}
  if(id==='bilekli'){up('#d8352b');ank('#d8352b',.13);sole('#ffffff',.045);k.ball(S,'#ffffff',.068,x,y-.372,z+.135,{s:[1.05,.6,.75]});lace('#ffffff');for(const i of [-1,1])k.cyl(S,'#ffffff',.028,.028,.012,x+i*.085,y-.24,z-.01,{rz:PI/2,seg:16})}
  if(id==='kosu'){up('#1f2a44');k.box(S,'#c6f23c',.17,.05,.3,x,y-.4,z+.05,{r:.022}).box(S,'#ff5a8a',.172,.02,.1,x,y-.405,z-.045,{r:.008}).box(S,'#c6f23c',.158,.02,.12,x,y-.35,z+.02,{r:.008,rx:-.5}).box(S,'#ff5a8a',.05,.06,.02,x,y-.31,z-.09,{r:.008});lace('#c6f23c')}
  if(id==='bot'){up('#9a6234');ank('#9a6234',.15);k.tor(S,'#e9d7b8',.09,.022,x,y-.185,z,{rx:PI/2,seg:20});sole('#3a2a20',.045,.172,.295);lace('#e8c04a')}
  if(id==='loafer'){up('#6d1f24','gloss');sole('#2a1512',.026);k.box('gloss','#541519',.13,.022,.05,x,y-.314,z+.075,{r:.009,rx:.12}).box('metal','#e3b04b',.06,.014,.018,x,y-.302,z+.078,{r:.005,seg:1})}
  if(id==='paten'){up('#ffffff');ank('#ffffff',.14);k.box(S,'#34b3c0',.158,.03,.1,x,y-.35,z+.03,{r:.01});lace('#34b3c0');k.box('metal','#b8c2cd',.05,.02,.26,x,y-.418,z+.045,{r:.006});for(const a of [-.05,.14])for(const i of [-1,1])k.cyl('gloss','#ff7aa8',.035,.035,.045,x+i*.05,y-.43,z+a,{rz:PI/2,seg:18})}
  if(id==='altinayak'){up('#f0bd4a','metal');ank('#f0bd4a',.11,'metal');sole('#ffffff',.045);lace('#ffffff');for(const i of [-1,1]){k.ball('metal','#ffe09a',.05,x+i*.09,y-.27,z-.05,{s:[.25,1,1.3]}).ball('metal','#ffe09a',.035,x+i*.1,y-.25,z-.1,{s:[.25,1,1.3]})}}
}
// ---- Kafa ----
function head(k,c,hatId){
  const y=1.68,F=c.face||c.skin,cover=!['yok','kulaklik','tac'].includes(hatId)
  if(c.kind==='robot'){
    k.cyl('metal','#8793a0',.06,.07,.16,0,1.44,0).box('gloss',F,.46,.42,.4,0,y+.01,0,{r:.11,seg:5}).box('gloss','#141b26',.36,.2,.05,0,y+.03,.19,{r:.05})
    for(const i of [-1,1])k.box('fire','#5ff0e0',.065,.085,.02,i*.085,y+.04,.213,{r:.009}).cyl('metal','#8793a0',.065,.065,.07,i*.25,y,0,{rz:PI/2}).cyl('gloss','#f07f2e',.04,.04,.09,i*.255,y,0,{rz:PI/2});for(let i=-2;i<3;i++)k.box('metal','#8793a0',.02,.03,.02,i*.035,y-.12,.2,{r:.005,seg:1})
    if(!cover)k.cyl('metal','#8793a0',.012,.012,.13,0,y+.27,0,{seg:8}).ball('gloss','#f07f2e',.04,0,y+.35,0);return}
  k.cyl(S,F,.075,.085,.14,0,1.44,0).ball(S,F,.235,0,y,0,{s:[c.kind?1.04:.95,1.08,1],seg:30,seg2:22})
  if(c.kind){const f=c.kind==='fox';k.ball(S,'#fff7ec',.13,0,y-.09,.13,{s:[1.15,.75,f?1.15:.95]}).ball(S,'#1b1517',f?.034:.03,0,y-.055,f?.285:.262,{s:[1.2,.8,.8],seg:12}).tor(S,'#3a2420',.035,.007,-.034,y-.103,f?.262:.245,{arc:PI,rz:PI,seg:10,seg2:5}).tor(S,'#3a2420',.035,.007,.034,y-.103,f?.262:.245,{arc:PI,rz:PI,seg:10,seg2:5})
    for(const i of [-1,1]){if(f){k.cyl(S,F,0,.1,.24,i*.155,y+.25,-.02,{rz:-i*.32,seg:16,s:[1,1,.6]}).cyl(S,'#3a2018',0,.055,.1,i*.178,y+.325,-.02,{rz:-i*.32,seg:14,s:[1,1,.7]});k.ball(S,'#fff7ec',.1,i*.14,y-.08,.1,{s:[.9,.8,.9]})}else{k.ball(S,c.hair,.09,i*.18,y+.2,-.02,{s:[1,1,.6]});k.ball(S,c.hair,.07,i*.095,y+.02,.19,{s:[.85,1.15,.45],rz:-i*.45})}
      k.ball(S,'#ffffff',.038,i*.09,y+.03,f?.205:.212,{s:[1,1.2,.6],seg:14}).ball(S,'#1d1512',.027,i*.088,y+.03,f?.226:.232,{s:[1,1.2,.5],seg:12}).ball(S,'#fff',.009,i*.088+.01,y+.045,f?.24:.246,{seg:6})}
    return}
  k.ball(S,F,.13,0,y-.13,.07,{s:[1.15,.8,1]})
  for(const i of [-1,1]){
    k.ball(S,F,.05,i*.225,y-.02,0,{s:[.5,1.1,.9],seg:12}).ball(S,'#ffffff',.044,i*.085,y+.03,.198,{s:[1,1.2,.6],seg:14}).ball(S,c.lash?'#4b6b3a':'#2a1a12',.027,i*.083,y+.028,.223,{s:[1,1.15,.5],seg:12}).ball(S,'#120c0a',.014,i*.083,y+.028,.234,{s:[1,1.15,.5],seg:8}).ball(S,'#fff',.008,i*.083+.01,y+.042,.239,{seg:6})
    k.box(S,c.beard?'#d9d9dc':c.hair,.085,.02,.03,i*.085,y+.105,.212,{r:.01,rz:-i*.12,seg:1}).ball(S,'#e58a74',.035,i*.14,y-.055,.172,{s:[1,.6,.4],seg:10})
    if(c.lash)k.box(S,'#1d120e',.07,.012,.02,i*.095,y+.078,.216,{r:.005,rz:i*.25,seg:1})
    if(c.freckle)for(const q of [0,1,2])k.ball(S,'#c98155',.007,i*(.09+q*.022),y-.035-(q%2)*.018,.216-q*.008,{seg:6})
    if(c.glasses)k.tor('metal','#5b6470',.062,.008,i*.088,y+.03,.235,{seg:26,seg2:6}).cyl('metal','#5b6470',.006,.006,.2,i*.17,y+.04,.14,{rx:PI/2,ry:0,seg:6})}
  if(c.glasses)k.cyl('metal','#5b6470',.006,.006,.05,0,y+.04,.24,{rz:PI/2,seg:6})
  k.ball(S,F,.034,0,y-.03,.235,{s:[.9,1,1],seg:12}).tor(S,'#a33d35',.05,.011,0,y-.085,.203,{arc:PI,rz:PI,seg:14,seg2:6,s:[1,.7,1]})
  if(c.stache)for(const i of [-1,1])k.ball(S,c.hair,.048,i*.045,y-.062,.226,{s:[1.35,.55,.6],rz:-i*.25,seg:12})
  if(c.beard){for(let i=0;i<9;i++){const a=(i/8-.5)*2.5;k.ball(S,'#f1f1f3',.075,Math.sin(a)*.185,y-.15-Math.cos(a)*.03,Math.cos(a)*.15+.01,{seg:12})}k.ball(S,'#f1f1f3',.12,0,y-.2,.12,{s:[1.1,.9,.8]});for(const i of [-1,1])k.ball(S,'#fff',.05,i*.048,y-.06,.226,{s:[1.35,.55,.6],rz:-i*.2,seg:12})}
  // saç
  if(cover)k.add(S,new THREE.SphereGeometry(.246,26,10,0,6.283,PI*.36,PI*.3),c.hair,0,y,-.018,{rx:-.25})
  else{k.add(S,new THREE.SphereGeometry(.255,28,16,0,6.283,0,PI*.52),c.hair,0,y+.02,-.022,{rx:-.42,s:[1,1.08,1]});if(c.spiky)for(let i=0;i<9;i++){const a=(i%5-2)*.42,b=Math.floor(i/5)*.5;k.cyl(S,c.hair,0,.07,.16,Math.sin(a)*.17,y+.25-b*.04,-.02+.12-b*.28,{rz:-a*.8,rx:.35-b,seg:8})}}
  if(c.curly)for(let i=0;i<26;i++){const a=i*2.4,h=1-i/26*1.7,r=Math.sqrt(Math.max(0,1-h*h)),X=Math.cos(a)*r*.225,ZZ=Math.sin(a)*r*.21-.06;if(ZZ>.08&&h<.6)continue;if(cover&&h>.15)continue;k.ball(S,c.hair,.09,X*(h<0?1.15:1),y+.04+h*.21,ZZ,{seg:11,seg2:8})}
  if(c.long){k.ball(S,c.hair,.215,0,y-.1,-.1,{s:[1.12,1.35,.75],seg:24}).ball(S,c.hair,.15,0,y-.36,-.14,{s:[1.15,1.3,.6],seg:20});for(const i of [-1,1])k.ball(S,c.hair,.075,i*.215,y-.08,.04,{s:[.6,2,.8]});k.ball('gloss','#e4405f',.03,.2,y+.1,.1)}
}
// ---- Gözlük ve aksesuarlar ----
export function gozluk(k,id,y=1.68){if(!id||id==='yok')return;const [c,l,m]={yuvarlak:['#3a2c22','#cfe8f2','matte'],gunes:['#15171c','#1b2430','gloss'],yildiz:['#e4405f','#ffb9c9','gloss'],kalp:['#e4405f','#ff9ab4','gloss'],dalgic:['#1f7f86','#9fe3ee','gloss'],altingoz:['#f0bd4a','#2b2140','metal']}[id]||['#222','#fff','matte']
  if(id==='dalgic'){k.box('gloss',c,.35,.16,.07,0,y+.035,.225,{r:.035}).box('gloss',l,.29,.1,.03,0,y+.035,.255,{r:.03}).tor(S,'#15171c',.245,.02,0,y+.035,0,{rx:PI/2,seg:30});return}
  for(const i of [-1,1]){const x=i*.09,z=.25;if(id==='yildiz'||id==='kalp'){const h=new THREE.Shape();if(id==='kalp'){h.moveTo(0,-.07);h.bezierCurveTo(-.12,.0,-.07,.09,0,.04);h.bezierCurveTo(.07,.09,.12,0,0,-.07)}else for(let j=0;j<=10;j++){const a=j*PI/5+PI/2,r=j%2?.042:.088;h[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}k.add('gloss',new THREE.ExtrudeGeometry(h,{depth:.012,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),c,x,y+.032,z)}
    else if(id==='yuvarlak')k.tor(m,c,.06,.009,x,y+.03,z,{seg:28,seg2:8});else k.box(m,c,.135,.095,.02,x,y+.03,z-.004,{r:.03,ry:i*.12}).box('gloss',l,.11,.07,.012,x,y+.03,z+.008,{r:.025,ry:i*.12})
    k.cyl(m,c,.007,.007,.22,i*.2,y+.045,.14,{rx:PI/2,seg:6})}
  k.cyl(m,c,.007,.007,.05,0,y+.045,.255,{rz:PI/2,seg:6})}
const aksG=(k,id)=>{if(id==='papyon'){for(const i of [-1,1])k.cyl('gloss','#c8402f',.014,.058,.09,i*.05,1.4,.175,{rz:i*PI/2,seg:10,s:[1,1,.55]});k.ball('gloss','#8f2a1d',.024,0,1.4,.18)}
  if(id==='kolye'){for(let i=0;i<17;i++){const a=(i/16-.5)*2.6,x=Math.sin(a)*.125,y=1.4-Math.cos(a)*.13;k.ball('gloss','#fffaf0',.016,x,y,Z(Math.min(.2,Math.abs(x)),y)+.014,{seg:10})}k.ball('gloss','#34b3c0',.026,0,1.245,Z(0,1.245)+.02,{s:[1,1.3,.7]})}
  if(id==='madalya'){for(const i of [-1,1])patch(k,S,'#c8402f',[[i*.07,1.4],[i*.1,1.395],[i*.018,1.17],[i*-.008,1.17]],.02);k.cyl('metal','#f0bd4a',.055,.055,.02,0,1.13,Z(0,1.13)+.03,{rx:PI/2,seg:26}).ball('metal','#ffe09a',.026,0,1.13,Z(0,1.13)+.04,{s:[1,1,.4]})}}
export function avatar(w){
  const c=CH[w.char]||CH.usta,o=OUT[w.outfit]||OUT.klasik,k=new Kit(),rob=c.kind==='robot',hand=o.glove||c.skin,fat=o.fat?1.14:1
  k.add(S,lathe(prof),o.top,0,0,0,{s:[1,1,.74]}).cyl(S,o.bot,.205,.215,.16,0,.83,0,{s:[1,1,.78]});o.d(k);head(k,c,w.hat);hat(k,w.hat,1.68);gozluk(k,w.gozluk);aksG(k,w.aks)
  if(c.kind==='fox')k.add(S,cap(.075,.26),c.skin,0,.86,-.3,{rx:-.95}).ball(S,'#fff7ec',.085,0,.99,-.44,{s:[1,1.1,1]})
  if(c.kind==='panda')k.ball(S,'#fafafa',.07,0,.84,-.2)
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);b.add(k.build());const J={body:b}
  for(const i of [-1,1]){const n=i<0?'L':'R',a=new THREE.Group(),e=new THREE.Group();a.position.set(i*.27,1.33,0);a.rotation.z=i*.12;b.add(a)
    const u=new Kit().add(S,cap(.068*fat,.2),o.top,0,-.14,0).ball(S,o.top,.085*fat,0,0,0);if(o.armstripe)u.box(S,o.armstripe,.012,.24,.03,i*.068,-.14,0,{r:.005,seg:1});if(o.short)u.cyl(S,o.top,.076,.082,.06,0,-.2,0);a.add(u.build())
    e.position.y=-.28;a.add(e);const f=new Kit().add(S,cap(.056*fat,.17),o.short?c.skin:o.top,0,-.11,0);if(o.cuff)f.cyl(S,o.cuff,.064*fat,.066*fat,.045,0,-.195,0)
    rob?f.ball('metal','#8793a0',.066,0,-.265,0):f.ball(S,hand,.065,0,-.27,0,{s:[.8,1.1,1]}).ball(S,hand,.026,0,-.255,.055,{seg:10});if(i>0&&/saat/.test(w.aks||'')){const A=w.aks==='altinsaat';f.cyl(A?'metal':S,A?'#f0bd4a':'#23272d',.071*fat,.071*fat,.04,0,-.185,0,{seg:20}).cyl('metal',A?'#ffe09a':'#cfd6dd',.042,.042,.03,.07*fat,-.185,0,{rz:PI/2,seg:20}).cyl('gloss',A?'#1a2a55':'#ffffff',.034,.034,.034,.072*fat,-.185,0,{rz:PI/2,seg:20})}e.add(f.build());J['arm'+n]=a;J['el'+n]=e
    const l=new THREE.Group(),q=new THREE.Group();l.position.set(i*.105,.8,0);g.add(l);const h=new Kit().add(S,cap(.095*fat,.24),o.bot,0,-.18,0);if(o.legstripe)h.box(S,o.legstripe,.012,.34,.03,i*.095,-.18,0,{r:.005,seg:1});l.add(h.build())
    q.position.y=-.37;l.add(q);const s=new Kit().add(S,cap(.078*fat,.22),o.bot,0,-.16,0);if(o.legstripe)s.box(S,o.legstripe,.012,.26,.028,i*.078,-.15,0,{r:.005,seg:1});shoe(s,w.shoe);q.add(s.build());J['leg'+n]=l;J['kn'+n]=q}
  g.userData={J,ph:0,carry:0,mv:0};return g}

// Prosedürel dokular, geometri birleştirici, su ve malzemeler
import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export {THREE,RoundedBoxGeometry,mergeGeometries}

// ---------- Telefonun gücü ----------
// iskele-q: ayarlardan seçilen kalite (0 otomatik, 1 yüksek, 2 4K, 3 akıcı). iskele-hafif: otomatik ayarın zayıf bulduğu telefon
const ls=k=>{try{return localStorage.getItem(k)}catch{return null}},Q=+ls('iskele-q')||0
function zayif(){try{if((navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4)return true;const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info'),r=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext();return /Mali-(4|T|G3|G5[127])|Adreno \(TM\) ([2-5]\d\d|6[01]\d)|PowerVR|SwiftShader|llvmpipe/i.test(r)}catch{return false}}
export const HAFIF=typeof document!=='undefined'&&(Q===3||Q===0&&(ls('iskele-hafif')==='1'||zayif()))
const D=HAFIF?.5:Q===1||Q===2?1:.75   // yuvarlak parçaların ayrıntısı
export const sg=(n,en=5)=>Math.max(Math.min(n,en),Math.round(n*D))
let seed=7
export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
export const rr=(a,b)=>a+rnd()*(b-a)

function canvas(n,draw){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);return c}
function tex(c,srgb=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
// Yükseklik dizisinden döşenebilir normal haritası
function normalMap(h,n,k){
  const d=new Uint8Array(n*n*4),g=(x,y)=>h[((y+n)%n)*n+(x+n)%n]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let a=(g(x-1,y)-g(x+1,y))*k,b=(g(x,y-1)-g(x,y+1))*k,l=1/Math.hypot(a,b,1),i=(y*n+x)*4
    d[i]=(a*l*.5+.5)*255;d[i+1]=(b*l*.5+.5)*255;d[i+2]=(l*.5+.5)*255;d[i+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
function fbm(n,base,oct){
  const out=new Float32Array(n*n);let amp=1,sum=0
  for(let o=0;o<oct;o++){
    const p=base<<o,g=Float32Array.from({length:p*p},rnd)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      let u=x/n*p,v=y/n*p,i=u|0,j=v|0,a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
      const q=(i,j)=>g[(j%p)*p+i%p]
      out[y*n+x]+=amp*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)}
    sum+=amp;amp*=.5}
  for(let i=0;i<out.length;i++)out[i]/=sum
  return out}
function voronoi(n,k){
  const pts=Array.from({length:k},()=>[rnd()*n,rnd()*n]),d=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let a=1e9,b=1e9
    for(const [u,v] of pts){let p=Math.abs(u-x),q=Math.abs(v-y);p=Math.min(p,n-p);q=Math.min(q,n-q);const l=Math.sqrt(p*p+q*q);if(l<a){b=a;a=l}else if(l<b)b=l}
    const v=Math.max(0,1-(b-a)/(n*.045))*255,i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function fromCanvasHeight(c,k){const n=c.width,d=c.getContext('2d').getImageData(0,0,n,n).data,h=new Float32Array(n*n);for(let i=0;i<h.length;i++)h[i]=d[i*4]/255;return normalMap(h,n,k)}

function speckle(g,n,count,a){for(let i=0;i<count;i++){g.fillStyle=rnd()<.5?`rgba(255,255,255,${a})`:`rgba(60,40,25,${a})`;const r=rr(.5,2.2);g.fillRect(rnd()*n,rnd()*n,r,r)}}
const N=1024
const tileC=canvas(N,(g,n)=>{
  g.fillStyle='#b9a891';g.fillRect(0,0,n,n);const s=n/4
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const v=rr(-7,7),b=(i+j)%2?[236,224,205]:[222,205,181]
    g.fillStyle=`rgb(${b.map(x=>x+v|0)})`;g.beginPath();g.roundRect(i*s+5,j*s+5,s-10,s-10,9);g.fill()
    g.save();g.clip();for(let k=0;k<9;k++){g.strokeStyle=`rgba(150,120,90,${rr(.03,.1)})`;g.lineWidth=rr(1,4);g.beginPath();let x=i*s+rnd()*s,y=j*s;g.moveTo(x,y);for(let q=0;q<5;q++){x+=rr(-50,50);y+=s/5;g.lineTo(x,y)}g.stroke()}g.restore()}
  speckle(g,n,5200,.05)})
const tileH=canvas(N/2,(g,n)=>{g.fillStyle='#000';g.fillRect(0,0,n,n);const s=n/4;g.filter='blur(1.5px)';g.fillStyle='#fff';for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.roundRect(i*s+3,j*s+3,s-6,s-6,5);g.fill()}})
const woodC=canvas(N,(g,n)=>{
  const s=n/6
  for(let i=0;i<6;i++){
    const v=rr(-16,14);g.fillStyle=`rgb(${176+v},${124+v*.8},${78+v*.6})`;g.fillRect(0,i*s,n,s)
    for(let k=0;k<46;k++){g.strokeStyle=`rgba(${rnd()<.6?'82,46,20':'235,190,130'},${rr(.05,.2)})`;g.lineWidth=rr(.6,2.6);const y=i*s+rnd()*s,f=rr(1,4)|0,a=rr(1,6),h=rnd()*6;g.beginPath();for(let x=0;x<=n;x+=16)g.lineTo(x,y+Math.sin(x/n*6.283*f+h)*a);g.stroke()}
    g.fillStyle='rgba(38,20,10,.85)';g.fillRect(0,i*s-2,n,5)
    const e=(i*.37%1)*n;g.fillRect(e,i*s,4,s);g.fillStyle='rgba(50,34,24,.8)';for(const [dx,dy] of [[-16,.22],[-16,.78],[18,.22],[18,.78]]){g.beginPath();g.arc(e+dx,i*s+s*dy,5,0,7);g.fill()}}
  speckle(g,n,4000,.05)})
const brickC=canvas(512,(g,n)=>{
  g.fillStyle='#cbb9a4';g.fillRect(0,0,n,n);const h=n/8,w=n/4
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const v=rr(-18,18);g.fillStyle=`rgb(${176+v},${84+v*.7},${62+v*.6})`;g.beginPath();g.roundRect(i*w+(j%2?w/2:0)+4,j*h+4,w-8,h-8,5);g.fill()}
  speckle(g,n,6000,.1)})
export const T={
  tile:tex(tileC),tileN:fromCanvasHeight(tileH,2.2),wood:tex(woodC),woodN:fromCanvasHeight(woodC,2.4),
  brick:tex(brickC),brickN:fromCanvasHeight(brickC,2.6),
  waveN:normalMap(fbm(256,5,4),256,15),caustic:voronoi(256,34),
  grain:normalMap(fbm(256,40,2),256,1.4),
  soft:tex(canvas(128,(g,n)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.45,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)})),
  ao:tex(canvas(128,(g,n)=>{g.filter='blur(12px)';g.fillStyle='#000';g.fillRect(26,26,76,76)}))
}
const std=o=>new THREE.MeshStandardMaterial(o)
export const M={
  matte:std({vertexColors:true,roughness:.72}),
  gloss:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.32,clearcoat:.7,clearcoatRoughness:.2}),
  metal:std({vertexColors:true,roughness:.3,metalness:.9}),
  pan:std({vertexColors:true,roughness:.46,metalness:.55,normalMap:T.grain,normalScale:new THREE.Vector2(.35,.35)}),
  wood:std({vertexColors:true,map:T.wood,normalMap:T.woodN,normalScale:new THREE.Vector2(.7,.7),roughness:.68}),
  brick:std({vertexColors:true,map:T.brick,normalMap:T.brickN,roughness:.85}),
  tile:std({vertexColors:true,map:T.tile,normalMap:T.tileN,normalScale:new THREE.Vector2(.6,.6),roughness:.34}),
  glass:new THREE.MeshPhysicalMaterial({color:'#dff4ff',roughness:.06,transparent:true,opacity:.2,depthWrite:false,clearcoat:1}),
  lamp:std({color:'#fff1cf',emissive:'#ffc873',emissiveIntensity:.3}),
  fire:new THREE.MeshBasicMaterial({color:'#ffffff',vertexColors:true}),
  skin:std({vertexColors:true,roughness:.62}),
  food:std({vertexColors:true,roughness:.74,normalMap:null}),
  icing:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.4,clearcoat:.5,clearcoatRoughness:.3})
}
const UV={tile:.25,wood:.28,brick:.5,pan:.6}
const mt=new THREE.Matrix4(),eu=new THREE.Euler(),qt=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),col=new THREE.Color()
// Aynı malzemedeki parçaları tek çizim çağrısında toplar
export class Kit{
  constructor(){this.b={}}
  add(m,geo,color,x=0,y=0,z=0,o={}){
    let g=geo.index?geo.toNonIndexed():geo.clone()
    const s=o.s??1,sv=Array.isArray(s)?s:[s,s,s]
    mt.compose(v1.set(x,y,z),qt.setFromEuler(eu.set(o.rx||0,o.ry||0,o.rz||0)),v2.set(...sv));g.applyMatrix4(mt)
    const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3);col.set(color)
    for(let i=0;i<p.count;i++){c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
    g.setAttribute('color',new THREE.BufferAttribute(c,3))
    if(UV[m]){const k=UV[m],u=new Float32Array(p.count*2)
      for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),d=Math.abs(n.getZ(i))
        let q=b>=a&&b>=d?[X,Z]:a>d?[Z,Y]:[X,Y];if(o.turn)q=[q[1],q[0]];u[i*2]=q[0]*k;u[i*2+1]=q[1]*k}
      g.setAttribute('uv',new THREE.BufferAttribute(u,2))}else g.deleteAttribute('uv')
    for(const k in g.attributes)if(!['position','normal','color','uv'].includes(k))g.deleteAttribute(k)
    ;(this.b[m]||(this.b[m]=[])).push(g);return this}
  box(m,c,w,h,d,x,y,z,o={}){return this.add(m,new RoundedBoxGeometry(w,h,d,D<.6?1:Math.min(o.seg||3,D<1?2:9),Math.min(o.r??.08,w/2.01,h/2.01,d/2.01)),c,x,y,z,o)}
  cyl(m,c,r1,r2,h,x,y,z,o={}){return this.add(m,new THREE.CylinderGeometry(r1,r2,h,sg(o.seg||24,6)),c,x,y,z,o)}
  ball(m,c,r,x,y,z,o={}){return this.add(m,new THREE.SphereGeometry(r,sg(o.seg||18,6),sg(o.seg2||12,4)),c,x,y,z,o)}
  tor(m,c,r,t,x,y,z,o={}){return this.add(m,new THREE.TorusGeometry(r,t,sg(o.seg2||10,4),sg(o.seg||28,8),o.arc||6.2832),c,x,y,z,o)}
  build(o={}){const g=new THREE.Group();for(const m in this.b){const e=new THREE.Mesh(mergeGeometries(this.b[m]),M[m]);e.castShadow=o.cast??m!=='tile';e.receiveShadow=true;if(m==='glass'||m==='fire'||m==='lamp')e.castShadow=false;g.add(e)}return g}
  geo(){return mergeGeometries(Object.values(this.b).flat())}
}
// Zemine yazı / simge basan düz pano
export function decal(w,h,draw,o={}){
  const px=o.px||150,c=document.createElement('canvas');c.width=w*px;c.height=h*px
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
  m.rotation.x=-Math.PI/2;m.receiveShadow=true
  m.redraw=a=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.scale(px,px);draw(g,w,h,a);t.needsUpdate=true};m.redraw();return m}
export function text(g,str,x,y,size,fill='#fff',weight=800){g.font=`${weight} ${size}px Baloo, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill;g.fillText(str,x,y)}

export const water=new THREE.ShaderMaterial({
  uniforms:{t:{value:0},nm:{value:T.waveN},ca:{value:T.caustic},deep:{value:new THREE.Color()},shal:{value:new THREE.Color()},sky:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:new THREE.Vector3()},
    rects:{value:Array.from({length:6},()=>new THREE.Vector4(0,0,-1,-1))},glow:{value:0}},
  vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`precision highp float;varying vec3 w;uniform float t,glow;uniform sampler2D nm,ca;uniform vec3 deep,shal,sky,sunC,sunD;uniform vec4 rects[6];
  float sd(vec2 p){float d=99.;for(int i=0;i<6;i++){vec4 r=rects[i];if(r.z<0.)continue;vec2 q=abs(p-r.xy)-r.zw;d=min(d,length(max(q,0.))+min(max(q.x,q.y),0.));}return d;}
  void main(){
    vec2 p=w.xz;
    vec3 a=texture2D(nm,p*.055+vec2(t*.012,t*.018)).xyz*2.-1.,b=texture2D(nm,p*.13+vec2(-t*.022,t*.011)).xyz*2.-1.;
    vec3 n=normalize(vec3((a.x+b.x)*.42,1.,(a.y+b.y)*.42)),v=normalize(cameraPosition-w);
    float d=sd(p+n.xz*.5),near=exp(-max(d,0.)*.32);
    vec2 cp=p*.105+n.xz*.10;
    float c=min(texture2D(ca,cp+t*.006).r,texture2D(ca,cp*1.23-t*.008+.4).r);
    vec3 col=mix(deep,shal,near*.75+.12+a.x*.1);
    col+=shal*pow(c,1.3)*(.35+near*.7);
    float f=pow(1.-max(dot(n,v),0.),4.);
    col=mix(col,sky,clamp(f*1.1+.10,0.,.85));
    float s=pow(max(dot(reflect(-sunD,n),v),0.),220.);col+=sunC*s*2.2;
    float sh=smoothstep(1.1,.0,sd(p+vec2(-.9,-.7)));col*=1.-.42*sh;
    float ns=b.x*.5+a.y*.5;
    float w1=texture2D(ca,p*.21+vec2(t*.01,0.)).r,n2=texture2D(nm,p*.045+t*.006).x-.5;
    float foam=smoothstep(.20,.0,d+ns*.4+n2*.6)*.85+smoothstep(.30,.0,abs(d-.75-.18*sin(t*1.1)+ns*.7+n2*2.6))*(.15+w1*.6);
    col=mix(col,mix(vec3(.93,.98,1.),sky,.25)*(1.-glow*.55),clamp(foam,0.,.92));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`})

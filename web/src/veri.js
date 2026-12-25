// Oyuncu sayacı: anonim hesap açar, belirli aralıklarla durumu Firestore'a yazar, panelden gelen hediyeyi teslim eder.
// İnternet yoksa ya da kural yayınlanmadıysa oyun hiç etkilenmez.
const LS='kurabiye.oyuncu',ID='https://identitytoolkit.googleapis.com/v1/accounts:',TK='https://securetoken.googleapis.com/v1/token',FS='https://firestore.googleapis.com/v1/'
let no=0;const bekle={};window.agCevap=(n,st,b)=>{const f=bekle[n];delete bekle[n];f&&f(st,b)}
// Android'de istek uygulama üzerinden gider (sayfanın kendi internet erişimi kapalı)
export function http(m,u,body,tok){const A=window.AndroidGelir,t=body?JSON.stringify(body):'';if(A?.istek)return new Promise(r=>{const n=++no;const zs=setTimeout(()=>window.agCevap(n,0,''),2e4);bekle[n]=(st,b)=>{clearTimeout(zs);let j={};try{j=JSON.parse(b)}catch{}r({st,j})};A.istek(n,m,u,t,tok||'')})
  return fetch(u,{method:m,headers:{'content-type':'application/json',...(tok?{authorization:'Bearer '+tok}:{})},body:t||undefined,keepalive:t.length<3e4,signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined}).then(async r=>({st:r.status,j:await r.json().catch(()=>({}))}))}
export function baslat(cfg,durum,hediye){
  if(!cfg.apiKey)return;let c={};try{c=JSON.parse(localStorage.getItem(LS))||{}}catch{}
  let tok='',bit=0,dur=0,mesgul=false,hT=0;const key='?key='+cfg.apiKey,yol=`projects/${cfg.projectId}/databases/(default)/documents`,sakla=()=>{try{localStorage.setItem(LS,JSON.stringify(c))}catch{}}
  async function jeton(){if(tok&&Date.now()<bit)return tok
    if(c.r){const r=await http('POST',TK+key,{grant_type:'refresh_token',refresh_token:c.r});if(r.st===200){c.r=r.j.refresh_token;sakla();tok=r.j.id_token;bit=Date.now()+3e6;return tok}if(!/USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN|TOKEN_EXPIRED/.test(r.j?.error?.message||''))return'';c={}}
    const r=await http('POST',ID+'signUp'+key,{returnSecureToken:true});if(r.st!==200)return'';c={u:r.j.localId,r:r.j.refreshToken};sakla();tok=r.j.idToken;bit=Date.now()+3e6;return tok}
  const alan=v=>typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)&&Math.abs(v)<9e15?{integerValue:''+v}:{doubleValue:v}):{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,alan(x)]))}}
  async function yaz(t,online,yeni){const d={...durum(),surum:cfg.surum,online},f=Object.fromEntries(Object.entries(d).map(([k,v])=>[k,alan(v)])),z=p=>({fieldPath:p,setToServerValue:'REQUEST_TIME'})
    return http('POST',FS+yol+':commit',{writes:[{update:{name:`${yol}/${cfg.koleksiyon}/${c.u}`,fields:f},updateMask:{fieldPaths:Object.keys(f)},updateTransforms:yeni?[z('son'),z('ilk')]:[z('son')],currentDocument:{exists:!yeni}}]},t)}
  async function hediyeler(t){if(Date.now()<hT)return;hT=Date.now()+24e4;const r=await http('GET',`${FS}${yol}/${cfg.koleksiyon}/${c.u}/hediye?pageSize=10`,null,t);if(r.st!==200)return
    for(const d of r.j.documents||[]){const n=k=>Number(d.fields?.[k]?.integerValue||0);if(hediye({id:d.name.split('/').pop(),para:n('para'),elmas:n('elmas')}))await http('DELETE',FS+d.name,null,t);else hT=0}}
  async function sinyal(online=true){if(mesgul||Date.now()<dur)return;mesgul=true
    try{const t=await jeton();if(!t)throw 0;let r=await yaz(t,online,!c.k);if([400,404,409].includes(r.st))r=await yaz(t,online,!!c.k);if(r.st===200){if(!c.k){c.k=1;sakla()}if(online)await hediyeler(t)}else throw 0}catch{dur=Date.now()+3e5}mesgul=false}
  setInterval(()=>{if(!document.hidden)sinyal()},cfg.saniye*1000);document.addEventListener('visibilitychange',()=>sinyal(!document.hidden));setTimeout(sinyal,4000)}

// Reklam ve satın alma köprüsü.
// Android: MainActivity içindeki `AndroidGelir` (AdMob + Play Billing). Tarayıcı: örnek reklam ve ücretsiz deneme satın alımı.
import {L} from './i18n.js'
const A=window.AndroidGelir,$=q=>document.querySelector(q);let bek=null,alim=null,fisler={},sun=null
export const fisDinle=a=>{sun=a}
// Google fişi önce sunucuda doğrulanır; sunucu yoksa ya da yanıt vermezse Play'in imzalı yanıtına güvenilir
async function teslim(id){const t=fisler[id];if(sun?.url&&sun.h.jeton&&t){const r=await sun.iste('fis',{urun:id,token:t});if(r.durum==='gecersiz'||r.durum==='baskasinin'&&id!=='reklamsiz'){alim(id,false);return}}alim(id,true)}
export const fiyatlar={},android=!!A
window.gelirCevap=(tur,veri,ok)=>{ // Android buradan cevap verir
  if(tur==='reklam'){const f=bek;bek=null;f&&f(!!ok)}
  if(tur==='fiyat')Object.assign(fiyatlar,JSON.parse(veri))
  if(tur==='fis'){const f=JSON.parse(veri);fisler[f.urun]=f.token}
  if(tur==='alindi')alim&&teslim(veri)
  if(tur==='iptal')alim&&alim(veri,false)
  if(tur==='deneme')denemeAl(veri)}
export const alimDinle=f=>{alim=f;A?.hazir()}
function ornek(odul,cb){const e=$('#ad');let n=5,h;e.innerHTML=`<div><b>${L('testReklam')}</b><p>${L('testReklamD')}</p><button disabled>${n}</button></div>`;e.hidden=false;const b=e.querySelector('button');h=setInterval(()=>{if(--n>0)b.textContent=n;else{clearInterval(h);b.disabled=false;b.textContent=L('kapat')}},1000);b.onclick=()=>{e.hidden=true;cb(true)}}
export function gecis(cb){if(A){bek=cb;A.gecisReklam()}else ornek(false,cb)}
export function odullu(cb){if(A){bek=cb;A.odulluReklam()}else ornek(true,cb)}
function denemeAl(id){const e=$('#ad');e.innerHTML=`<div><b>${L('testAl')}</b><p>${L('testAlD')}</p><button data-ok>${L('ekle')}</button><button class="alt">${L('vazgec')}</button></div>`;e.hidden=false;e.onclick=q=>{const b=q.target.closest('button');if(!b)return;e.onclick=null;e.hidden=true;alim&&alim(id,'ok'in b.dataset)}}
export const satinAl=id=>A?A.satinAl(id):denemeAl(id)
export const geriYukle=()=>A?.geriYukle(),gizlilik=()=>A?.gizlilik()

// Oyun sunucusu istemcisi. Adres tek yerde: Android'de app/build.gradle > OYUN_SUNUCUSU, tarayıcıda config.js > SUNUCU. Boşsa oyun tamamen çevrimdışı çalışır.
import {http} from './veri.js'
import {SUNUCU} from './config.js'
const LS='iskele-hesap';let h={};try{h=JSON.parse(localStorage.getItem(LS))||{}}catch{}
let kaynak=SUNUCU;try{kaynak=window.AndroidGelir?.sunucu?.()||window.__SUNUCU||SUNUCU}catch{}
export const ag={url:String(kaynak).replace(/\/+$/,''),fark:0,rtt:200,acik:null,h,
  yaz(q){h=ag.h=q;try{localStorage.setItem(LS,JSON.stringify(q))}catch{}},
  async ham(i,g={},jeton){if(!ag.url)return{hata:'sunucu_yok'};const a=Date.now();let r;try{r=await http('POST',ag.url+'/api',{i,...g},jeton)}catch{r={st:0,j:{}}}
    ag.acik=r.st>0&&r.st<500;if(!ag.acik)return{hata:'baglanti'};const b=Date.now();ag.rtt=ag.rtt*.7+(b-a)*.3;if(r.j.zaman)ag.fark=r.j.zaman-(a+b)/2;return r.st===200?r.j:{hata:r.j.hata||'sunucu'}},
  async giris(bilgi){if(h.jeton)return true;const r=await ag.ham('kayit',bilgi());if(r.hata)return false;ag.yaz({id:r.id,jeton:r.jeton,kod:r.kod});return true},
  async iste(i,g){if(!h.jeton)return{hata:ag.url?'baglanti':'sunucu_yok'};return ag.ham(i,g,h.jeton)}}
export const cevrimici=()=>typeof navigator==='undefined'||navigator.onLine!==false

// Patronlar Arenası maç içi: hareket kaydı, süre, rakip göstergesi, yeniden bağlanma. Puanı sunucu hesaplar; antrenmanda aynı kurallarla cihaz hesaplar.
import * as K from '../../server/kural.mjs'
export {K}
const LS='iskele-mac'
export const macOku=()=>{try{const m=JSON.parse(localStorage.getItem(LS));if(m&&Date.now()+m.fark<m.basla+(K.SURE+120)*1000)return m;localStorage.removeItem(LS)}catch{}return null}
export const macYaz=m=>{try{localStorage.setItem(LS,JSON.stringify(m))}catch{}}
export const macSil=()=>{try{localStorage.removeItem(LS);localStorage.removeItem('iskele-mac-kayit')}catch{}}
export function arenaKur(m,s,ag){
  const a=s.ar.log?s.ar:(s.ar={log:[],alinan:0,mi:0,kal:K.musteri(m.tohum,0).need});let son=null,yol=0,bek=false,bitti=null,rl=m.yerel?K.benzet(m.tohum,m.yerel,m.id):null,ucTerk=0
  const A={m,rakip:{ciro:0,para:0,bagli:true},ben:{ciro:0},kopuk:false,sn:()=>(Date.now()+m.fark-m.basla)/1000,
    kapatSatir(){if(son){a.log.push(son);son=null}},
    yaz(k,n=1){const t=Math.round(A.sn()*100)/100;if(t<0||t>K.SURE)return;if(k==='g'){A.kapatSatir();a.log.push(['g',t,n]);return}if(son&&son[0]===k&&t-son.b<.3)son[1]=t,son[2]+=n;else{A.kapatSatir();son=[k,t,n];son.b=t}},
    musteri(i){const q=K.musteri(m.tohum,i);return i===a.mi?{...q,need:a.kal}:q},
    satildi(c){a.kal=c.need;if(c.need<=0){a.mi++;a.kal=K.musteri(m.tohum,a.mi).need}},
    kaydet(){if(son&&A.sn()-son.b>=.3)A.kapatSatir()},
    durum(sn=Math.min(K.SURE,A.sn())){return K.degerlendir([...a.log,...(son?[son]:[])],m.tohum,sn)},
    async tik(dt,save){ // her karede çağrılır; ~1,5 sn'de bir sunucuya gider
      if(bitti)return bitti;const sn=A.sn();if((yol-=dt)>0||bek)return null;yol=sn>=K.SURE?.6:1.5;A.kaydet();if(sn>=K.SURE)A.kapatSatir()
      A.ben=A.durum();if(rl){const r=K.degerlendir(rl,m.tohum,Math.min(K.SURE,Math.max(0,sn)));A.rakip={...r,bagli:true};if(sn>=K.SURE||ucTerk)return bitti=A.yerelSonuc();save();return null}
      save();bek=true;const bas=a.alinan,r=await ag.iste('mac',{id:m.id,bas,log:a.log.slice(bas,bas+300),...(ucTerk?{terk:1}:sn>=K.SURE&&a.log.length-bas<=300?{bitti:1}:{})});bek=false
      if(r.hata){A.kopuk=true;if(r.hata==='mac_yok'||r.hata==='giris')return bitti={hata:1};return null}
      A.kopuk=false;if(r.alinan>=0)a.alinan=r.alinan;if(r.rakip)A.rakip=r.rakip;if(r.sonuc)return bitti=r.sonuc;return null},
    yerelSonuc(){const ra=A.durum(K.SURE),rb=K.degerlendir(rl,m.tohum),p=K.puanla(ra,rb),t=!!ucTerk;return{id:0,tip:'yerel',sonuc:t?'m':!p.kazanan?'b':p.kazanan==='a'?'g':'m',ben:p.a,o:p.b,kben:p.ka,ko:p.kb,rben:ra,ro:rb,terk:t,rterk:false,lig:0,jeton:0,katilim:0,rakip:m.rakip}},
    terk(){ucTerk=1;yol=0}}
  return A}

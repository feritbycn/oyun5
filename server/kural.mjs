// ARENA KURALLARI — oyun, sunucu ve yapay zekâ AYNI dosyayı kullanır. Puanı her zaman sunucu, hareket kaydından yeniden hesaplar.
export const SURE=180,PARA=80,FIYAT=3,ADIM=3,TEPSI=35
export const GELIS={capacity:[60,1.5],shoes:[70,1.5],oven:[80,1.5],serve:[70,1.5],vitrin:[60,1.5],recipe:[120,1.6]}
export const capL=l=>20+(l<21?l*2:40+(l-20)),stokL=l=>48+l*6,spdL=l=>5.2+3.4*l/(l+18),bakeL=l=>3.2/(1+l*.1),serL=l=>.19/(1+l*.05),recL=l=>1+l*.05
export const fiyatU=(id,l)=>Math.round(GELIS[id][0]*GELIS[id][1]**l)
export const rng=t=>{let a=t>>>0;return()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
// i. müşteri: iki oyuncuda da birebir aynı
export const musteri=(tohum,i)=>{const r=rng(tohum*7919+i*104729);return{need:i<2?5:[5,5,10,10,15][r()*5|0],vip:i>3&&(i+1)%7===0,tip:r()*10|0}}
const bosSv=()=>({capacity:0,shoes:0,oven:0,serve:0,vitrin:0,recipe:0})
// Kayıt satırı: [tür, saniye, adet|kimlik] — t:topla b:bırak s:sat g:geliştir
export function degerlendir(log,tohum,bitis=SURE){
  let para=PARA,el=0,stok=0,tepsi=TEPSI,hazir=0,ciro=0,yatirim=0,top=0,ct=0,sonT=0,son={t:-9,b:-9,s:-9},mi=0,m=musteri(tohum,0),kal=m.need,gel=.6,mem=0,hiz=0;const sv=bosSv(),hata=[],L=k=>sv[k]*ADIM
  for(const [k,t,n] of log||[]){
    if(typeof t!=='number'||!isFinite(t)||t<sonT-.05||t<0){hata.push('zaman');continue}if(t>bitis+.3)break
    if(k!=='g'&&!(Number.isInteger(n)&&n>0&&n<=200)){hata.push('adet');continue}
    const dt=t-(son[k]??-9);sonT=Math.max(sonT,t)
    if(k==='t'){if(!tepsi&&t>=hazir-.15)tepsi=TEPSI;if(n>tepsi||el+n>capL(L('capacity'))||n>(dt+.9)/.04||t-son.b<.25){hata.push('topla');continue}el+=n;tepsi-=n;top+=n;if(!tepsi)hazir=t+bakeL(L('oven'))}
    else if(k==='b'){if(n>el||stok+n>stokL(L('vitrin'))||n>(dt+.9)/.03||t-son.t<.25){hata.push('birak');continue}el-=n;stok+=n}
    else if(k==='s'){if(n>stok||n>(dt+.9)/(serL(L('serve'))*.8)){hata.push('sat');continue}stok-=n
      for(let i=0;i<n;i++){const g=Math.floor((FIYAT*(m.vip?2:1)*recL(L('recipe'))+hiz)*1e6)/1e6,tam=Math.floor(g+1e-6);hiz=g-tam;para+=tam;ciro+=tam;ct++;if(--kal<=0){mem+=Math.max(0,Math.min(1,1-(t-gel-12)/28));mi++;gel=t+.6;m=musteri(tohum,mi);kal=m.need}}}
    else if(k==='g'){if(!GELIS[n]){hata.push('gelistir');continue}const c=fiyatU(n,sv[n]);if(c>para){hata.push('para');continue}para-=c;yatirim+=c;sv[n]++}
    else hata.push('tur');son[k]=t}
  return{ciro,yatirim,memnun:mi?Math.round(mem/mi*Math.min(1,mi/8)*1000)/10:0,para:Math.floor(para),satis:ct,musteri:mi,topla:top,sv,hata}}
export const AGIRLIK={ciro:50,yatirim:25,memnun:15,para:10}
export function puanla(a,b){const A={},B={};let x=0,y=0;for(const k in AGIRLIK){const m=Math.max(a[k],b[k]);A[k]=m>0?AGIRLIK[k]*a[k]/m:0;B[k]=m>0?AGIRLIK[k]*b[k]/m:0;x+=A[k];y+=B[k]}const r=v=>Math.round(v*100)/100;for(const k in A){A[k]=r(A[k]);B[k]=r(B[k])}x=r(x);y=r(y);return{a:x,b:y,ka:A,kb:B,kazanan:Math.abs(x-y)<.01?'':x>y?'a':'b'}}
// Kişilikler: öncelik sırası, elde tutulan nakit ve kariyer alışkanlığı
export const KISILIK={
  yatirimci:{o:['capacity','oven','serve','recipe','shoes','vitrin'],nakit:0,al:.35},tasarrufcu:{o:['capacity','serve'],nakit:260,al:.12},
  gosteris:{o:['shoes','recipe','capacity','vitrin'],nakit:40,al:.95},koleksiyoncu:{o:['vitrin','capacity','oven','recipe'],nakit:60,al:.85},
  rekabetci:{o:['capacity','shoes','oven','serve','recipe'],nakit:0,al:.45},satis:{o:['serve','recipe','capacity','oven'],nakit:20,al:.4},
  personel:{o:['shoes','capacity','serve','oven'],nakit:80,al:.4},acemi:{o:['vitrin','shoes'],nakit:150,al:.3},profesyonel:{o:['capacity','oven','recipe','serve','shoes'],nakit:0,al:.55}}
// Yapay zekâ: aynı hız, taşıma, pişme ve para sınırlarıyla oynar
export function benzet(tohum,{beceri=.7,kisilik='rekabetci'},ek=0){
  const r=rng(tohum*31+ek*977+7),K=KISILIK[kisilik]||KISILIK.rekabetci,sv=bosSv(),L=k=>sv[k]*ADIM,log=[],b=Math.max(.3,Math.min(1,beceri)),y=d=>d/(spdL(L('shoes'))*(.72+.26*b))+(1-b)*(.5+r()*1.4)
  let t=.6+r()*(1.6-b),para=PARA,el=0,stok=0,tepsi=TEPSI,hazir=0,mi=0,m=musteri(tohum,0),kal=m.need,hiz=0,oi=0;const yaz=(k,n)=>log.push([k,Math.round(t*100)/100,n])
  while(t<SURE){
    let hedef=Math.min(capL(L('capacity')),Math.ceil(capL(L('capacity'))*(.7+.3*b)))
    for(let g=0;g<4&&el<hedef&&t<SURE;g++){if(!tepsi){if(el>=hedef*.6||el&&hazir-t>1.5)break;t=Math.max(t,hazir+1.05);tepsi=TEPSI}const n=Math.min(tepsi,hedef-el);let k=n;while(k>0&&t<SURE){const q=Math.min(5,k);t+=q*(.075+.07*(1-b));el+=q;tepsi-=q;k-=q;yaz('t',q)}if(!tepsi)hazir=t+bakeL(L('oven'))}
    t+=y(6.2);if(t>=SURE)break
    const n=Math.min(el,stokL(L('vitrin'))-stok);if(n>0){t+=n*.042+.05;el-=n;stok+=n;yaz('b',n)}
    t+=y(4.1)
    while(stok>0&&t<SURE){const q=Math.min(stok,kal,5);t+=q*serL(L('serve'))*(1.05+.25*(1-b));stok-=q;yaz('s',q);for(let i=0;i<q;i++){const g=FIYAT*(m.vip?2:1)*recL(L('recipe'))+hiz,z=Math.floor(g+1e-6);hiz=g-z;para+=z}kal-=q;if(kal<=0){mi++;m=musteri(tohum,mi);kal=m.need;t+=.95}}
    for(let g=0;g<3&&t<SURE-12;g++){const id=K.o[oi%K.o.length],c=fiyatU(id,sv[id]);if(para-c<K.nakit)break;t+=.9+(1-b)*1.4;para-=c;yaz('g',id);sv[id]++;oi++;if(r()>b)break}
    t+=y(5.4)}
  return log.filter(e=>e[1]<=SURE)}

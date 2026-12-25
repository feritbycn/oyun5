// Mal varlığı kataloğu — oyun ve sunucu aynı listeyi kullanır. f: başlangıç fiyatı (oyun doları)
export const VARLIK=[
 {id:'kulube',k:'ev',f:4000},{id:'sehirevi',k:'ev',f:14000},{id:'modernev',k:'ev',f:38000},
 {id:'tasvilla',k:'villa',f:90000},{id:'sahilvilla',k:'villa',f:180000},{id:'malikane',k:'malikane',f:600000},
 {id:'sehirli',k:'oto',f:3000},{id:'sedan',k:'oto',f:9000},{id:'yarisci',k:'spor',f:45000},{id:'super',k:'spor',f:150000},{id:'arazi',k:'suv',f:26000},
 {id:'yat',k:'yat',f:420000},{id:'helikopter',k:'heli',f:320000},{id:'jet',k:'jet',f:1200000},{id:'ada',k:'ada',f:3500000},
 {id:'market',k:'isletme',f:60000},{id:'otel',k:'isletme',f:850000}]
export const ORAN=[.2,.35,.55,.9],GARAJ=[2,4,6,10,15,20],GARAJF=[0,8000,25000,80000,220000,600000],MAXSV=5
export const ARAC=['oto','spor','suv'],bul=id=>VARLIK.find(v=>v.id===id)
export const gelisF=(id,sv,oran=ORAN,fi={})=>Math.round((fi[id]??bul(id).f)*oran[sv-1])
// Değer her zaman harcanan paradan azdır: alışın %80'i + geliştirmenin %60'ı. Satışta bunun %70'i ödenir.
export const deger=(a,oran=ORAN,fi={})=>{const f=fi[a.t]??bul(a.t)?.f;if(!f)return 0;let g=0;for(let i=1;i<Math.min(MAXSV,a.sv);i++)g+=f*oran[i-1];return Math.round(f*.8+g*.6)}
export const ISL={temiz:25,kasa:700,teras:2500,kasa2:5000,donut:600,kruvasan:3000,cupcake:9000,makaron:26000,pasta:75000}
export const isletmeDeger=(own={},sube=[])=>{let t=0;for(const q in ISL)if(own[q])t+=ISL[q]*.5;sube.forEach((l,i)=>{t+=6000*2.1**i*.5});return t}
export const satisF=(a,o,f)=>Math.round(deger(a,o,f)*.7)

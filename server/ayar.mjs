// Yönetim panelinden değiştirilebilen varsayılan ayarlar
export const AYAR={
 ozellik:{arena:true,arkadas:true,varlik:true,siralama:true,rapor:true,ziyaret:true,bulut:true,premium:true},
 eslesme:{botTeklifSn:8,pencere:120,pencereArtis:50,kolayMac:3},
 lig:{galibiyet:25,beraberlik:5,maglubiyet:-10,seri3:5,seri5:10,terk:-20,botGalibiyet:8,botBeraberlik:2,botMaglubiyet:-3,botHaftalikEnCok:120},
 odul:[{para:25000,elmas:250,jeton:500,efekt:'altin',esya:['cer_tac','isim_altin','kiy_sampiyon']},{para:15000,elmas:150,jeton:300,efekt:'gumus',esya:['cer_gumus','isim_gumus']},{para:7500,elmas:75,jeton:150,efekt:'bronz',esya:['cer_bronz','isim_bronz']}],
 jeton:{galibiyet:10,maglubiyet:3},
 bot:{sayi:24,zorluk:1,simDk:10},
 arkadas:{kapasite:50,davetSn:30,davetSaatlik:20,istekGunluk:40,odulAcik:true,odulPara:50,odulGunluk:3,supheliGunluk:12},
 varlik:{fiyat:{},oran:[.2,.35,.55,.9]},
 magaza:{kapali:[],indirim:0},
 reklam:{ilk:240,ara:210,sadeceBolumSonu:false,teklifAra:55}}
export const birles=(a,b)=>{if(Array.isArray(a)||typeof a!=='object'||a===null)return b===undefined?a:b;const o={...a};for(const k in b||{})o[k]=k in a?birles(a[k],b[k]):b[k];return o}

// ============ OYUN AYARLARI — sayıları buradan değiştir, sonra `npm run build` ============
export const CFG={
  alma:1,                    // satın alma alanında kaç saniye durulur
  // --- Zorunlu (geçiş) reklam ---
  reklamIlk:240,             // oyun açıldıktan kaç saniye sonra ilk reklam
  reklamAra:210,             // sonraki reklamlar arası saniye
  reklamSadeceBolumSonu:false, // true: oyun ortasında hiç çıkmaz, yalnızca bölüm bitince
  reklamGeri:5,              // köşedeki geri sayım
  // --- Ödüllü reklam teklifleri ---
  teklifIlk:40,teklifAra:55, // teklif düğmesi ne sıklıkla çıkar
  teklifSure:20,             // düğme kaç saniye ekranda kalır
  // --- Ekonomi ---
  bolumKazanc:.03,           // her bölüm satışlara +%3
  bolumElmas:10,yumurta:10,
  calisan:75,calisanArtis:1.95,                 // işe alma: ilk fiyat ve her yeni kişide çarpan
  calisanHiz:90,calisanKap:110,kasiyerHiz:160,  // çalışan geliştirme ilk fiyatları
  gelistirArtis:1.42,                           // her seviyede fiyat bu kadar katlanır (sınır yok)
  mola:220,molaArtis:1.5,hayvan:300,hayvanArtis:1.5,
  kasiyer:350,
  altinSans:.09,altinKat:5,                     // altın tepsi: çıkma olasılığı ve fiyat katı
  // --- Şubeler (sınırsız) ---
  sube:6000,subeArtis:2.1,subeGelir:4,subeGelirArtis:1.75,subeGelistir:.22,subeGelistirArtis:1.36,
  cevrimdisiDk:2,cevrimdisiMaxSaat:4 // oyun kapalıyken çalışan başına dakikada 2$
}
// Oyun sunucusu (Patronlar Arenası, arkadaşlar, bulut yedek). Android'de app/build.gradle içindeki OYUN_SUNUCUSU kullanılır.
export const SUNUCU='https://kurabiye.82-153-241-210.sslip.io'
// Yeni özellikler: false yaparsan o bölüm oyundan tamamen kalkar, kayıtlar silinmez
export const OZELLIK={menu:true,arena:true,varlik:true,siralama:true,arkadas:true,premium:true,bulut:true}
// Ürünler: sırayla açılır. firin 0 = büyük fırın, 1 = sol fırın
export const URUN=[
  {id:'kurabiye',fiyat:1,ac:0,firin:0,h:.1},
  {id:'donut',fiyat:2,ac:600,firin:1,h:.1},
  {id:'kruvasan',fiyat:3,ac:3000,firin:0,h:.12},
  {id:'cupcake',fiyat:5,ac:9000,firin:1,h:.17},
  {id:'makaron',fiyat:7,ac:26000,firin:0,h:.14},
  {id:'pasta',fiyat:10,ac:75000,firin:1,h:.16},
  {id:'altin',fiyat:0,ac:0,firin:-1,h:.1}] // altın tepsi: fiyatı otomatik hesaplanır
// Geliştirmeler: [kimlik, ilk fiyat, fiyat çarpanı, simge] — hepsi sınırsız
export const GELISTIR=[['capacity',60,1.42,'bag'],['shoes',80,1.5,'shoe'],['oven',90,1.45,'oven'],['serve',100,1.45,'reg'],['vitrin',120,1.45,'vit'],['recipe',250,1.55,'book']]
export const ALAN={temiz:25,kasa:700,teras:2500,kasa2:5000}
// Şube türleri sırayla açılır, bitince baştan başlar
export const SUBE=[['kahve','#7a4a2c'],['dondurma','#e87fa6'],['limonata','#e6b820'],['simit','#c9772c'],['waffle','#c8402f'],['cay','#1f7f86'],['balik','#2f6f9d'],['cicek','#5a9a48']]
// Yönetim paneli veritabanı (Firebase web ayarı, gizli değildir)
export const VERI={apiKey:'AIzaSyCmUa5FvdzOSmgdlTOkhtnA4Z66aLM9Fq8',projectId:'buspuzzle-f7c84',koleksiyon:'kurabiye',saniye:90,surum:'4.2.2'}
// Ödüllü reklam teklifleri (sure: saniye)
export const TEKLIF=[
  {id:'para',sure:90,ikon:'coin'},{id:'hiz',sure:90,ikon:'bolt'},{id:'yardimci',sure:120,ikon:'chef'},
  {id:'kasiyer',sure:120,ikon:'reg'},{id:'elmas',adet:5,ikon:'gem'}]
// Gerçek parayla satılanlar. Kimlikler Play Console'daki ürün kimlikleriyle AYNI olmalı.
// ornek: yalnızca Play fiyatı gelmediğinde görünen örnek fiyat
export const MAGAZA=[
  {id:'reklamsiz',ornek:'₺99,99',kalici:1,ikon:'noad'},
  {id:'sezon_bileti',ornek:'₺79,99',sezon:1,ikon:'star'},
  {id:'paket_baslangic',ornek:'₺49,99',elmas:120,para:500,boost:{para:900,hiz:900},ikon:'gift'},
  {id:'paket_hizli',ornek:'₺39,99',elmas:30,boost:{hiz:1800,yardimci:1800},ikon:'bolt'},
  {id:'paket_patron',ornek:'₺149,99',elmas:350,para:3000,boost:{para:3600,hiz:3600,yardimci:3600,kasiyer:3600},ikon:'star'},
  {id:'elmas_100',ornek:'₺34,99',elmas:100,ikon:'gem'},{id:'elmas_550',ornek:'₺149,99',elmas:550,ikon:'gem'},
  {id:'elmas_1200',ornek:'₺279,99',elmas:1200,ikon:'gem'},{id:'elmas_3000',ornek:'₺599,99',elmas:3000,ikon:'gem'}]
// 7 günlük giriş hediyesi: [para, elmas]
export const GUNLUK=[[50,0],[0,5],[150,0],[0,10],[400,0],[0,15],[1000,30]]

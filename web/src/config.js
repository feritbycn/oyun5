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
  bolumKazanc:.05,           // her bölüm satışlara +%5
  bolumElmas:10,yumurta:10,
  calisan:75,calisanArtis:1.5,calisanMax:10,calisanGelistir:60,
  kasiyer:300,kasiyerGelistir:90,gelistirArtis:1.6,
  cevrimdisiDk:2,cevrimdisiMaxSaat:4 // oyun kapalıyken çalışan başına dakikada 2$
}
// Ürünler: sırayla açılır. firin 0 = büyük fırın, 1 = sol fırın
export const URUN=[
  {id:'kurabiye',fiyat:1,ac:0,firin:0,h:.1},
  {id:'donut',fiyat:2,ac:500,firin:1,h:.1},
  {id:'kruvasan',fiyat:3,ac:1200,firin:0,h:.12},
  {id:'cupcake',fiyat:5,ac:2600,firin:1,h:.17},
  {id:'makaron',fiyat:7,ac:5500,firin:0,h:.14},
  {id:'pasta',fiyat:10,ac:11000,firin:1,h:.16}]
// Ödüllü reklam teklifleri (sure: saniye)
export const TEKLIF=[
  {id:'para',sure:90,ikon:'coin'},{id:'hiz',sure:90,ikon:'bolt'},{id:'yardimci',sure:120,ikon:'chef'},
  {id:'kasiyer',sure:120,ikon:'reg'},{id:'elmas',adet:5,ikon:'gem'}]
// Gerçek parayla satılanlar. Kimlikler Play Console'daki ürün kimlikleriyle AYNI olmalı.
// ornek: yalnızca Play fiyatı gelmediğinde görünen örnek fiyat
export const MAGAZA=[
  {id:'reklamsiz',ornek:'₺99,99',kalici:1,ikon:'noad'},
  {id:'paket_baslangic',ornek:'₺49,99',elmas:120,para:500,boost:{para:900,hiz:900},ikon:'gift'},
  {id:'paket_hizli',ornek:'₺39,99',elmas:30,boost:{hiz:1800,yardimci:1800},ikon:'bolt'},
  {id:'paket_patron',ornek:'₺149,99',elmas:350,para:3000,boost:{para:3600,hiz:3600,yardimci:3600,kasiyer:3600},ikon:'star'},
  {id:'elmas_100',ornek:'₺34,99',elmas:100,ikon:'gem'},{id:'elmas_550',ornek:'₺149,99',elmas:550,ikon:'gem'},
  {id:'elmas_1200',ornek:'₺279,99',elmas:1200,ikon:'gem'},{id:'elmas_3000',ornek:'₺599,99',elmas:3000,ikon:'gem'}]
// 7 günlük giriş hediyesi: [para, elmas]
export const GUNLUK=[[50,0],[0,5],[150,0],[0,10],[400,0],[0,15],[1000,30]]

# Kurabiye İskelesi 3D – Ekleme ve yayın rehberi

Oyundaki sayıların, ürünlerin, reklamların ve mağazanın tamamı `web/src/config.js` dosyasında. Bir şeyi değiştirdikten sonra `web` klasöründe `npm install` (ilk seferde) ve `npm run build` çalıştır. GitHub'a gönderince APK kendiliğinden derlenir.

## 1. Hangi dosya ne işe yarar?

| Dosya | İçinde ne var |
|---|---|
| `web/src/config.js` | Fiyatlar, reklam süreleri, teklifler, ürünler, paketler, günlük hediye |
| `web/src/wardrobe.js` | Karakter, kıyafet, şapka, ayakkabı tasarımları ve elmas fiyatları |
| `web/src/foods.js` | Kruvasan, cupcake, makaron, pasta modelleri |
| `web/src/i18n.js` | Türkçe, İngilizce, Almanca bütün yazılar ve müşteri baloncukları |
| `web/src/gelir.js` | Oyun ile reklam/satın alma arasındaki köprü |
| `app/.../Gelir.java` | Android tarafı: AdMob ve Google Play satın alma |
| `app/build.gradle` | AdMob kimlikleri, sürüm numarası |

## 2. Yayından önce yapman gerekenler

Bu adımlar senin hesaplarını gerektirir, kodla yapılamaz.

### Reklam (AdMob)
1. admob.google.com adresinde hesap aç, Android uygulaması ekle.
2. Bir **Geçiş** (Interstitial) ve bir **Ödüllü** (Rewarded) reklam birimi oluştur.
3. Üç kimliği `app/build.gradle` dosyasının başındaki `ADMOB_UYGULAMA`, `ADMOB_GECIS`, `ADMOB_ODULLU` satırlarına yaz. Şu an Google'ın herkese açık test kimlikleri yazılı.
4. AdMob > Gizlilik ve mesajlaşma bölümünde Avrupa onay mesajını yayınla. Oyun bu mesajı kendisi gösterir.
5. Kendi gerçek reklamlarına asla tıklama. Debug APK bu yüzden her zaman test reklamı gösterir.

### Gerçek parayla satış (Google Play)
1. Play Console hesabı ve ödeme profili aç, uygulamayı oluştur.
2. **Para kazanma > Ürünler > Tek seferlik ürünler** altında şu kimlikleri birebir aynı yazımla aç ve etkinleştir:

| Kimlik | İçerik | Örnek fiyat |
|---|---|---|
| `reklamsiz` | Zorunlu reklamları kalıcı kaldırır | ₺99,99 |
| `paket_baslangic` | 120 elmas, 500$, 15 dk 2x para ve hız | ₺49,99 |
| `paket_hizli` | 30 elmas, 30 dk 2x hız ve yardımcı | ₺39,99 |
| `paket_patron` | 350 elmas, 3000$, 60 dk bütün güçler | ₺149,99 |
| `elmas_100` / `elmas_550` / `elmas_1200` / `elmas_3000` | Elmas | ₺34,99 / ₺149,99 / ₺279,99 / ₺599,99 |

Fiyatlar öneridir. Asıl fiyatı Play Console'da sen belirlersin, oyun onu otomatik gösterir.
3. Uygulamayı önce **Dahili test** kanalına yükle ve Gmail adresini lisans test kullanıcısı yap; böylece ücret ödemeden denersin.
4. Play'e APK değil, kendi anahtarınla imzalanmış **AAB** yüklenir: Android Studio > Build > Generate Signed App Bundle. Anahtar dosyasını kaybetme ve GitHub'a koyma.

GitHub'dan inen deneme APK'sında Play ürünleri bulunmadığı için "Ücretsiz dene" penceresi çıkar, para çekilmez. Release sürümde bu pencere yoktur.

### Mağaza kuralları
- Zorunlu reklam oyun ortasında çıkınca AdMob ihlal sayabilir. Oyun mümkünse reklamı bölüm sonuna denk getirir ve 5 saniye önceden haber verir. En güvenlisi yalnızca bölüm sonunda göstermektir: `config.js` içinde `reklamSadeceBolumSonu: true` yap.
- Play Console'daki içerik derecelendirme, veri güvenliği ve "reklam içerir / uygulama içi satın alma" bölümlerini doldur, bir gizlilik politikası adresi ekle.
- Yumurtadan çıkan hayvanlar şansa bağlı ve elmas parayla alınabiliyor. Olasılıkların görünür kalması gerekir, oyunda yazıyor.
- Hedef kitlende 13 yaş altı varsa çocuklara yönelik ek reklam kuralları uygulanır.

## 3. Yönetim paneli

Panel adresi: `https://feritbycn.github.io/oyun5/admin/`. Şu an online, bugün aktif, yeni, toplam oyuncu, bugün izlenen reklam, reklam izleyen kişi ve oyuncu listesi görünür. Oyuncuya tıklayınca ayrıntısı açılır, para ve elmas gönderebilirsin.

İlk kurulum (bir kez):
1. GitHub'da `oyun5` deposu > **Settings > Pages** > Source: *Deploy from a branch*, Branch: `main`, klasör: `/ (root)` > **Save**. Adres birkaç dakikada açılır.
2. Firebase Console > `buspuzzle-f7c84` > **Firestore > Rules**. `firebase/kurabiye.rules` dosyasının içeriğini `match /players/{uid} {` satırının hemen üstüne yapıştır, **Publish**'e bas. Başka satır silme.
3. Panele Bus Puzzle'daki yönetici Google hesabınla gir.

Oyuncu bilgisi anonimdir (rastgele ad, bölüm, para, reklam sayısı). Yine de gizlilik politikanda ve Play Console > Veri güvenliği bölümünde belirt. Veriler Bus Puzzle ile aynı Firebase projesinde, ayrı `kurabiye` koleksiyonunda durur ve ücretsiz kotayı paylaşır. Oyuncu sayısı çok artarsa `config.js` > `VERI.saniye` değerini büyüt ya da ayrı proje aç.

## 4. Sık yapılacak değişiklikler

- **Reklam sıklığı:** `reklamIlk` (ilk reklam, 240 sn), `reklamAra` (sonrakiler, 210 sn), `reklamGeri` (geri sayım, 5 sn).
- **Teklif düğmesi:** `teklifAra` (ne sıklıkla, 55 sn), `teklifSure` (ekranda kalma, 20 sn). Ödül süreleri `TEKLIF` listesinde.
- **Alma süresi:** `alma: 1` (alanda durma saniyesi).
- **Bölüm başına kazanç:** `bolumKazanc: .03` (%3).
- **Geliştirme fiyatları:** `GELISTIR` listesi: `[kimlik, ilk fiyat, her seviyede çarpan, simge]`. Çarpanı büyütürsen oyun zorlaşır.
- **Alan fiyatları:** `ALAN` ve `URUN` listeleri. **Şubeler:** `sube` (ilk fiyat), `subeArtis` (her yeni şubede çarpan), `subeGelir` (saniyede kazanç).
- **Altın tepsi:** `altinSans` (.09 = %9), `altinKat` (5 kat).

### Yeni ürün eklemek
1. `foods.js` içine modelini yaz ve `FOOD` listesinin sonuna ekle.
2. `config.js` > `URUN` listesine satır ekle: `{id:'baklava',fiyat:14,ac:20000,firin:0,h:.12}`
3. `i18n.js` içine adını ekle: `baklava:['Baklava','Baklava','Baklava']`
4. `npm run gorsel` (küçük resim; bilgisayarda Python, Pillow ve Playwright kurulu olmalı), sonra `npm run build`.

### Yeni kıyafet, şapka, ayakkabı veya karakter
1. `wardrobe.js` > `CAT` listesine satır ekle: `['yelek',80]` (80 elmas) ya da `['yelek',0,500]` (500$).
2. Kıyafet için `OUT`, karakter için `CH`, şapka için `hat()`, ayakkabı için `shoe()` bölümüne tasarımını ekle. En yakın örneği kopyalayıp renklerini değiştirmek yeterlidir.
3. `i18n.js` içine `w_yelek:['Yelek','Vest','Weste']` ekle.
4. `npm run gorsel` ve `npm run build`.

### Yeni dil
Oyun 8 dilde: Türkçe, İngilizce, Almanca, Fransızca, İspanyolca, Portekizce, Rusça, Arapça. Metinler `web/src/i18n.js` ve `web/src/metin.js` (ilk üç dil) ile `web/src/diller1.js` ve `web/src/diller2.js` (diğer beş dil) dosyalarındadır. Yeni dil için `i18n.js` başındaki `DILLER` ve `DILAD` listesine ekle, her satıra bir sütun daha yaz. Çevirileri yayından önce o dili bilen birine okutman iyi olur.

### Yeni baloncuk yazısı
`i18n.js` içindeki `B` bölümü: `bekler`, `bos` (vitrin boş), `kizgin`, `mutlu`, `vip`.

## 5. Sürüm 4.0: Patronlar Arenası, mal varlığı ve arkadaşlar

### Oyun sunucusunu kurmak (bir kez)
Arena, sıralama, arkadaşlar, bulut yedek ve satın alma doğrulaması kendi sunucunda çalışır. Kurulana kadar kariyer, mal varlığı, kozmetik ve antrenman internetsiz çalışır; çevrimiçi düğmeler "sunucu henüz bağlı değil" yazar.

1. Ubuntu yüklü VPS'ine bağlan ve şunları çalıştır:
   ```
   git clone https://github.com/feritbycn/oyun5 && cd oyun5
   sudo bash server/kur.sh
   ```
2. Ekranda çıkan `https://…` adresini `app/build.gradle` içindeki `OYUN_SUNUCUSU` satırına yaz. GitHub yeni APK'yı kendisi derler.
3. Aynı ekrandaki yönetim adresine ilk parolayla gir ve parolanı değiştir.
4. Güncelleme için VPS'te `git pull` yapıp aynı komutu tekrar çalıştır; veriler silinmez.

Sunucunun verisi `veri/kurabiye.db` dosyasıdır, her gün otomatik yedeklenir.

### Satın almaları sunucuda doğrulamak
Google Cloud'da bir servis hesabı aç, Play Console'da bu hesaba "Finansal verileri görüntüleme" izni ver, JSON anahtarını sunucuda `veri/google.json` olarak kaydet. Dosya yokken satın alma yalnızca Google Play'in telefondaki onayıyla teslim edilir. Play Console'a yeni ürün olarak `sezon_bileti` ekle (tek seferlik ürün).

### Yönetim panelinden değiştirebildiklerin
Oyuncular, yapay zekâ rakipleri, maçlar, raporlar, arkadaşlıklar, şüpheli kayıtlar, satışlar, haftalık ödüller, lig puanları, mal varlığı fiyatları, mağaza indirimi ve reklam süreleri. "Özellikleri aç / kapat" bölümünden arkadaşlık, arena, sıralama ya da mal varlığını tek tek kapatabilirsin; kayıtlar silinmez.

### Reklam kuralı
- Zorunlu reklam oyun açıldıktan 4 dakika sonra, ardından her 3,5 dakikada bir gelir; 5 saniye önceden haber verir. Maçta ve menüde hiç gelmez.
- `reklamsiz` satın alınca yalnızca zorunlu reklam kalkar. Ödüllü reklamlar isteyene açık kalır.
- Süreler sunucu kuruluysa panelden, değilse `web/src/config.js` dosyasından değişir.

### Dosyalar
| Dosya | İş |
|---|---|
| `web/src/patron.js`, `patron.css` | Ana menü ve bütün yeni ekranlar |
| `web/src/arena.js`, `server/kural.mjs` | Maç kaydı ve puan kuralları (oyun ile sunucu aynı kuralı kullanır) |
| `web/src/mal.js`, `server/varlik.mjs` | 17 mal varlığının 3D modelleri ve fiyatları |
| `web/src/kozmetik.js` | Çerçeve, isim efekti, kaplama, tema, başarı, sezon |
| `web/src/config.js` > `OZELLIK` | Bölümleri oyundan tamamen kaldırmak için aç/kapat |
| `server/` | Sunucu, yönetim paneli, 15 otomatik test (`npm test`) |

### Beğenmezsen eskiye dönmek
Bana **"BEĞENMEDİM, ESKİYE GERİ AL"** yazman yeterli. Güncellemeden önceki oyun `kurabiye-3.4-yedek` etiketinde ve `yedek/kurabiye-3.4` dalında duruyor. Denendi: 3.4 aynı para, bölüm, çalışan ve reklamsız hakkıyla açılıyor. 4.0'da aldığın ev, araba ve kozmetikler ayrı kayıtta saklanır, yeniden 4.0'a geçersen geri gelir. Dönüş sürümünün `versionCode` değeri 9'dan büyük olmalı.

### Google Play veri formu
Oyun artık sunucuda takma ad, isteğe bağlı ülke, ilerleme yedeği ve maç geçmişi tutuyor. Play Console'daki Veri güvenliği formunda bunları belirt ve hesabını silmek isteyenler için bir iletişim adresi göster.

## 6. Sıradaki önerilerim

Bunlar henüz oyunda yok. Etkisine göre sıraladım.

1. **Bulut kaydı:** Play Games ile ilerleme telefon değişince kaybolmaz. Parayla elmas satacağın için önemli.
2. **Satın alma doğrulaması:** Satışlar artarsa faturaları bir sunucuda doğrulamak hileyi engeller.
3. **Yeni mekân:** İskele bitince dağ evi ya da çarşı; aynı kod, yeni görünüm.
4. **Mevsim kostümleri:** Ramazan, bayram, yılbaşı için sınırlı süreli kıyafetler.
5. **Paket servis:** Tekneyle gelen toplu sipariş, süreli ve yüksek ödüllü.
6. **Sıralama tablosu:** Haftalık en çok satan.

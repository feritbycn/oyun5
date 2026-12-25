# Kurabiye İskelesi 3D

Denizin üstünde bir fırın işlettiğin, tek elle oynanan 3D oyun. İnternet gerektirmez.

## Oyna
- **Tarayıcı:** `app/src/main/assets/index.html` dosyasını indir ve aç.
- **Android:** Actions > Android Debug APK > son çalışma > `Kurabiye-Iskelesi` çıktısını indir.

Parmağını basılı tutup sürükle (bilgisayarda yön tuşları veya WASD).

1. Tepsiden kurabiye topla, **BIRAK** alanına götür.
2. **SAT** alanında durup kendin sat (her kurabiye 1 para), paranı **KASA** alanından al.
3. Tepsi tamamen boşalınca fırından yenisi gelir.
4. Çöpü temizle (25), sonra **ÇALIŞANLAR** alanından yardımcı (75'ten başlar) veya kasiyer (300) al.

## Bölümler
Oyuna tek başına başlarsın. Bölümler boşalttığın tepsi sayısıyla ilerler: 10, 12, 14, 16... Bölüm sonu hediyesi para ve elmas verir; elmasla kazancı artıran hayvanlar açılır.
İlk 5 bölümde müşteriler hiç sıkılmaz. 6. bölümden sonra bekletirsen giderler.

## Görüntü kalitesi
Ayarlardan seçilir. Otomatik (telefona göre uyum), Yüksek (ekranın kendi çözünürlüğü), 4K (uzun kenar 3840 piksel; güçlü cihaz ister).

## Geliştirme
Kaynak kod `web/src` içinde. Değişiklikten sonra: `cd web && npm install && npm run build`
Android: JDK 17, SDK 36, Gradle 8.11.1 ile `gradle :app:assembleDebug`

Three.js (MIT) ve Baloo 2 yazı tipi (OFL) kullanır.

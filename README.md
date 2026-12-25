# Kurabiye İskelesi 3D

Denizin üstünde bir fırın işlettiğin, tek elle oynanan 3D oyun. İnternet gerektirmez.

## Oyna
- **Tarayıcı:** `app/src/main/assets/index.html` dosyasını indir ve aç.
- **Android:** Actions > Android Debug APK > son çalışma > `Kurabiye-Iskelesi` çıktısını indir.

Parmağını basılı tutup sürükle (bilgisayarda yön tuşları veya WASD). Tepsiden kurabiye topla, **BIRAK** alanına götür, **KASA** alanından kazancını al. Kesik çizgili alanlarda durarak yeni bölümler aç.

## Bölümler
- **1-5 kolay:** müşteriler sıkılmaz, ne varsa alır, fırın hızlıdır, oklar yolu gösterir.
- **6 ve sonrası:** müşterilerin sabrı vardır, donut isteyebilirler, hedefler büyür.

## Görüntü kalitesi
Ayarlardan seçilir. Otomatik (telefona göre uyum), Yüksek (ekranın kendi çözünürlüğü), 4K (uzun kenar 3840 piksel; güçlü cihaz ister).

## Geliştirme
Kaynak kod `web/src` içinde. Değişiklikten sonra: `cd web && npm install && npm run build`
Android: JDK 17, SDK 35, Gradle 8.9 ile `gradle :app:assembleDebug`

Three.js (MIT) ve Baloo 2 yazı tipi (OFL) kullanır.

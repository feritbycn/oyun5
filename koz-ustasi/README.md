# Köz Ustası 3D

Çatıda bir ızgara restoranı işlettiğin 3D oyun. Eti pişir, hamburgerleri kasaya taşı, parayı topla, dükkânı büyüt.

- **Oynamak için:** `index.html` dosyasını güncel Chrome ile aç. Tek dosyadır, internet gerektirmez.
- **Android:** Actions > Koz Ustasi Debug APK > son çalışma > `Koz-Ustasi` çıktısını indir.
- **Kontrol:** Parmağını sürükleyerek yürü ya da gitmek istediğin yere dokun. Klavyede yön tuşları veya WASD, mola için Esc.
- **Geliştirmeler:** Yerdeki karelerin üstünde dur. Çanta, Izgara, Çırak, Asansör, 2. Tezgâh ve Kasiyer bölüm bölüm açılır (sırasıyla 1, 2, 3, 5, 7 ve 10. bölüm).
- **Asansör:** Sokak siparişindeki sayı kadar hamburger bırak. Dolunca iner, parayla döner.
- **Bölümler:** İlk 5 bölüm kolaydır: siparişler küçük, pişirme hızlı, müşteriler sabırlı. 6. bölümden sonra müşterilerin sabrı sınırlıdır.
- **Grafik kalitesi:** Duraklat menüsünden Akıcı, Otomatik veya 4K. 4K güçlü telefon ister.

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `index.html` | Derlenmiş oyun |
| `android/` | Android Studio projesi (JDK 17, Gradle 8.9, SDK 35): `gradle :app:assembleDebug` |
| `kaynak/` | Oyunun kaynak kodu ve sesleri |

## Geliştirme

```
cd kaynak
npm install
npm test
npm run derle
```

`npm run derle` hem `index.html` dosyasını hem Android içindeki kopyayı yeniler. `npm test` ilk 15 bölümü otomatik oyuncuyla oynatır. Zorluk, fiyat ve açılma ayarları `kaynak/sim.js` içindedir (`PADS`, `goal`, `cookTime`, `serveTime`).

3D çizim için [three.js](https://threejs.org) (MIT lisansı) kullanılır.

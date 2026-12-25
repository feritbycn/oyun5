// Firebase web ayarları (gizli değildir). Oyundaki web/src/config.js > VERI ile aynı proje olmalı.
export const firebaseConfig = { apiKey: 'AIzaSyCmUa5FvdzOSmgdlTOkhtnA4Z66aLM9Fq8', authDomain: 'buspuzzle-f7c84.firebaseapp.com', projectId: 'buspuzzle-f7c84', appId: '1:575305540940:web:c07b0787c0488048db1be9' };
export const KOLEKSIYON = 'kurabiye';
export const KURAL = `    // ===== Kurabiye İskelesi =====
    match /kurabiye/{uid} {
      function ks(k) { return request.resource.data[k] is number && request.resource.data[k] >= 0; }
      function kGecerli() {
        let d = request.resource.data;
        return d.keys().hasOnly(['ad', 'bolum', 'para', 'elmas', 'tepsi', 'musteri', 'sube', 'calisan', 'odul', 'zorunlu', 'gun', 'gunReklam', 'sonReklam', 'tur', 'reklamsiz', 'dil', 'yer', 'surum', 'online', 'son', 'ilk'])
          && d.ad is string && d.ad.size() >= 1 && d.ad.size() <= 20
          && ks('bolum') && ks('para') && ks('elmas') && ks('tepsi') && ks('musteri') && ks('sube') && ks('calisan')
          && ks('odul') && ks('zorunlu') && ks('gunReklam') && ks('sonReklam')
          && d.gun is string && d.gun.size() <= 12 && d.dil is string && d.dil.size() <= 5
          && d.yer in ['android', 'web'] && d.surum is string && d.surum.size() <= 12
          && d.tur is map && d.tur.size() <= 12 && d.reklamsiz is bool && d.online is bool
          && d.son == request.time;
      }
      allow read: if isAdmin();
      allow delete: if isAdmin();
      allow create: if own(uid) && kGecerli() && request.resource.data.ilk == request.time;
      allow update: if own(uid) && kGecerli() && request.resource.data.ilk == resource.data.ilk;
      match /hediye/{id} {
        allow read, delete: if isAdmin() || own(uid);
        allow create: if isAdmin() && request.resource.data.keys().hasOnly(['para', 'elmas', 'at'])
          && request.resource.data.para is int && request.resource.data.elmas is int;
      }
    }
`;

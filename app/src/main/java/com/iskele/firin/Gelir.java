package com.iskele.firin;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import com.android.billingclient.api.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.interstitial.*;
import com.google.android.gms.ads.rewarded.*;
import com.google.android.ump.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/** Oyunun (JavaScript) reklam ve satın alma isteklerini AdMob ile Google Play'e bağlar. */
public class Gelir implements PurchasesUpdatedListener {
    /** Play Console'da AYNI kimliklerle "Tek seferlik ürün" olarak açılmalı. */
    private static final List<String> URUNLER = Arrays.asList("reklamsiz", "sezon_bileti",
        "paket_baslangic", "paket_hizli", "paket_patron", "elmas_100", "elmas_550", "elmas_1200", "elmas_3000");
    /** Tüketilmeyen (bir kez alınıp kalıcı olan) ürünler. */
    private static final Set<String> KALICI = Collections.singleton("reklamsiz");

    private final Activity a;
    private final WebView web;
    private final BillingClient play;
    private final ConsentInformation onay;
    private final AtomicBoolean reklamHazir = new AtomicBoolean();
    private final Map<String, ProductDetails> bilgi = new HashMap<>();
    private final Set<String> islenen = Collections.synchronizedSet(new HashSet<>());
    private InterstitialAd gecis;
    private RewardedAd odullu;
    private boolean kapandi, sayfaHazir, gecisYukleniyor, odulluYukleniyor;

    Gelir(Activity a, WebView web) {
        this.a = a; this.web = web;
        play = BillingClient.newBuilder(a).setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection().build();
        // Avrupa'daki kullanıcılar için reklam onayı; onaydan önce reklam istenmez
        onay = UserMessagingPlatform.getConsentInformation(a);
        onay.requestConsentInfoUpdate(a, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(a, e -> reklamBaslat()), e -> reklamBaslat());
        reklamBaslat();
    }

    private void js(String tur, String veri, boolean ok) {
        a.runOnUiThread(() -> web.evaluateJavascript("window.gelirCevap&&gelirCevap("
            + JSONObject.quote(tur) + "," + JSONObject.quote(veri) + "," + ok + ")", null));
    }

    // ---------- Reklam ----------
    private void reklamBaslat() {
        if (!onay.canRequestAds() || reklamHazir.getAndSet(true)) return;
        MobileAds.initialize(a, s -> a.runOnUiThread(() -> { gecisYukle(); odulluYukle(); }));
    }
    private void gecisYukle() {
        if (gecis != null || gecisYukleniyor || !reklamHazir.get()) return;
        gecisYukleniyor = true;
        InterstitialAd.load(a, BuildConfig.GECIS, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull InterstitialAd ad) { gecis = ad; gecisYukleniyor = false; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { gecisYukleniyor = false; }
        });
    }
    private void odulluYukle() {
        if (odullu != null || odulluYukleniyor || !reklamHazir.get()) return;
        odulluYukleniyor = true;
        RewardedAd.load(a, BuildConfig.ODULLU, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd ad) { odullu = ad; odulluYukleniyor = false; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { odulluYukleniyor = false; }
        });
    }
    @JavascriptInterface public void gecisReklam() {
        a.runOnUiThread(() -> {
            InterstitialAd ad = gecis; gecis = null;
            if (ad == null) { gecisYukle(); js("reklam", "", false); return; }
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override public void onAdDismissedFullScreenContent() { gecisYukle(); js("reklam", "", true); }
                @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { gecisYukle(); js("reklam", "", false); }
            });
            ad.show(a);
        });
    }
    @JavascriptInterface public void odulluReklam() {
        a.runOnUiThread(() -> {
            RewardedAd ad = odullu; odullu = null;
            if (ad == null) { odulluYukle(); js("reklam", "", false); return; }
            final boolean[] kazandi = {false};
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override public void onAdDismissedFullScreenContent() { odulluYukle(); js("reklam", "", kazandi[0]); }
                @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { odulluYukle(); js("reklam", "", false); }
            });
            ad.show(a, odul -> kazandi[0] = true);
        });
    }
    @JavascriptInterface public void gizlilik() {
        a.runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(a, e -> {}));
    }

    // ---------- Oyuncu sayacı (yönetim paneli) ----------
    private static final Set<String> SUNUCULAR = new HashSet<>(Arrays.asList(
        "firestore.googleapis.com", "identitytoolkit.googleapis.com", "securetoken.googleapis.com"));
    static { // Oyun sunucusunun adresi: app/build.gradle > OYUN_SUNUCUSU
        try { if (!BuildConfig.SUNUCU.isEmpty()) SUNUCULAR.add(new java.net.URL(BuildConfig.SUNUCU).getHost()); } catch (java.net.MalformedURLException ignored) {}
    }
    volatile String gelenKod;
    @JavascriptInterface public String kod() { String k = gelenKod; gelenKod = null; return k == null ? "" : k; }
    /** Maça giriş, maçtan çıkış ve dil değişiminde sayfayı uygulama yeniler. */
    @JavascriptInterface public void yenile_() { a.runOnUiThread(() -> { if (!kapandi) web.reload(); }); }
    @JavascriptInterface public String sunucu() { return BuildConfig.SUNUCU; }
    @JavascriptInterface public void paylas(String metin) {
        a.runOnUiThread(() -> a.startActivity(android.content.Intent.createChooser(new android.content.Intent(android.content.Intent.ACTION_SEND)
            .setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, metin), null)));
    }
    @JavascriptInterface public void kopyala(String metin) {
        a.runOnUiThread(() -> ((android.content.ClipboardManager) a.getSystemService(android.content.Context.CLIPBOARD_SERVICE))
            .setPrimaryClip(android.content.ClipData.newPlainText("kurabiye", metin)));
    }
    private final java.util.concurrent.ExecutorService ag = java.util.concurrent.Executors.newFixedThreadPool(3);
    /** Sayfanın kendi internet erişimi kapalıdır; yalnızca yukarıdaki adreslere istek gönderilir. */
    @JavascriptInterface public void istek(int no, String yontem, String adres, String govde, String jeton) {
        ag.execute(() -> {
            int durum = 0; String cevap = "";
            java.net.HttpURLConnection c = null;
            try {
                java.net.URL u = new java.net.URL(adres);
                if (!"https".equals(u.getProtocol()) || !SUNUCULAR.contains(u.getHost())) throw new java.io.IOException("izinsiz adres");
                c = (java.net.HttpURLConnection) u.openConnection();
                c.setConnectTimeout(8000); c.setReadTimeout(8000); c.setRequestMethod(yontem);
                if (!jeton.isEmpty()) c.setRequestProperty("Authorization", "Bearer " + jeton);
                if (!govde.isEmpty()) {
                    c.setDoOutput(true); c.setRequestProperty("Content-Type", "application/json");
                    try (java.io.OutputStream o = c.getOutputStream()) { o.write(govde.getBytes("UTF-8")); }
                }
                durum = c.getResponseCode();
                java.io.InputStream in = durum < 400 ? c.getInputStream() : c.getErrorStream();
                if (in != null) try (Scanner s = new Scanner(in, "UTF-8").useDelimiter("\\A")) { cevap = s.hasNext() ? s.next() : ""; }
            } catch (Exception e) { durum = 0; } finally { if (c != null) c.disconnect(); }
            final String k = "window.agCevap&&agCevap(" + no + "," + durum + "," + JSONObject.quote(cevap) + ")";
            a.runOnUiThread(() -> { if (!kapandi) web.evaluateJavascript(k, null); });
        });
    }

    // ---------- Satın alma ----------
    /** Oyun ekranı hazır olunca çağrılır; teslim ancak bundan sonra yapılır ki satın alım kaybolmasın. */
    @JavascriptInterface public void hazir() {
        a.runOnUiThread(() -> {
            sayfaHazir = true;
            play.startConnection(new BillingClientStateListener() {
                @Override public void onBillingSetupFinished(@NonNull BillingResult r) {
                    if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) return;
                    urunleriAl(); alimlariTara();
                }
                @Override public void onBillingServiceDisconnected() {}
            });
        });
    }
    void yenile() {
        gecisYukle(); odulluYukle();
        if (sayfaHazir && play.isReady()) alimlariTara();
    }
    void kapat() { kapandi = true; ag.shutdown(); play.endConnection(); }

    private void urunleriAl() {
        List<QueryProductDetailsParams.Product> l = new ArrayList<>();
        for (String id : URUNLER) l.add(QueryProductDetailsParams.Product.newBuilder()
            .setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(l).build(), (r, sonuc) -> {
            JSONObject f = new JSONObject();
            for (ProductDetails d : sonuc.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
                if (o == null) continue;
                try { f.put(d.getProductId(), o.getFormattedPrice()); } catch (org.json.JSONException ignored) {}
                a.runOnUiThread(() -> bilgi.put(d.getProductId(), d));
            }
            js("fiyat", f.toString(), true);
        });
    }
    @JavascriptInterface public void satinAl(String id) {
        a.runOnUiThread(() -> {
            if (!URUNLER.contains(id)) return;
            ProductDetails d = bilgi.get(id);
            if (d == null) { // Play ürünü bulunamadı: debug'da ücretsiz deneme, release'de iptal
                js(BuildConfig.DEBUG ? "deneme" : "iptal", id, false);
                if (play.isReady()) urunleriAl();
                return;
            }
            BillingResult r = play.launchBillingFlow(a, BillingFlowParams.newBuilder().setProductDetailsParamsList(
                Collections.singletonList(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build())).build());
            if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) alimlariTara();
            else if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) js("iptal", id, false);
        });
    }
    @JavascriptInterface public void geriYukle() { a.runOnUiThread(this::alimlariTara); }

    @Override public void onPurchasesUpdated(@NonNull BillingResult r, List<Purchase> l) {
        if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && l != null) for (Purchase p : l) isle(p);
        else if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) alimlariTara();
        else js("iptal", "reklamsiz", false);
    }
    private void alimlariTara() {
        play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, l) -> { for (Purchase p : l) isle(p); });
    }
    private void isle(Purchase p) {
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || !islenen.add(p.getPurchaseToken())) return;
        String id = p.getProducts().get(0);
        try { js("fis", new JSONObject().put("urun", id).put("token", p.getPurchaseToken()).toString(), true); } catch (org.json.JSONException ignored) {}
        if (KALICI.contains(id)) {
            js("alindi", id, true);
            if (!p.isAcknowledged()) play.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(p.getPurchaseToken()).build(), r -> { if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) islenen.remove(p.getPurchaseToken()); });
        } else play.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), (r, t) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) js("alindi", id, true); // tüketildikten sonra bir kez teslim
            else islenen.remove(t);
        });
    }
}

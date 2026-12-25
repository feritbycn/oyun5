package com.iskele.firin;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.view.View;

public class MainActivity extends Activity {
    private WebView web;
    private Gelir gelir;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setTextZoom(100);
        web.setBackgroundColor(0xFF1D6F86);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            /** Telefon belleği bitip sayfa kapanırsa ekran donmasın: oyun kaldığı yerden yeniden açılır. */
            @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                recreate(); return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return !"file:///android_asset/index.html".equals(req.getUrl().toString()); // yalnızca oyunun kendi sayfası yenilenebilir
            }
        });
        gelir = new Gelir(this, web);
        web.addJavascriptInterface(gelir, "AndroidGelir"); // yalnızca uygulamanın içindeki sayfa yüklenir
        baglanti(getIntent());
        web.loadUrl("file:///android_asset/index.html");
    }
    /** kurabiye://ekle/PK-123456 bağlantısıyla açıldıysa kodu oyuna iletir. */
    private void baglanti(android.content.Intent i) {
        android.net.Uri u = i == null ? null : i.getData();
        String k = u == null ? null : u.getLastPathSegment();
        if (k != null && k.matches("PK-\\d{6}")) gelir.gelenKod = k;
    }
    @Override protected void onNewIntent(android.content.Intent i) {
        super.onNewIntent(i); baglanti(i);
        if (gelir.gelenKod != null) web.evaluateJavascript("window.kodGeldi&&kodGeldi()", null);
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.geriTusu?geriTusu():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if(focus) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override protected void onPause() {
        web.evaluateJavascript("if(typeof save==='function')save()",null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {super.onResume(); web.onResume(); gelir.yenile();}
    @Override protected void onDestroy(){ gelir.kapat(); web.destroy(); super.onDestroy(); }
}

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
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return true;
            }
        });
        gelir = new Gelir(this, web);
        web.addJavascriptInterface(gelir, "AndroidGelir"); // yalnızca uygulamanın içindeki sayfa yüklenir
        web.loadUrl("file:///android_asset/index.html");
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

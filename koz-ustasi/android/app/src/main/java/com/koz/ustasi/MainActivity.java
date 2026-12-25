package com.koz.ustasi;
import android.app.Activity;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
public class MainActivity extends Activity {
 private WebView game;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  game=new WebView(this);
  game.setBackgroundColor(0xFF17130F);
  game.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
  game.getSettings().setJavaScriptEnabled(true);
  game.getSettings().setDomStorageEnabled(true);
  game.getSettings().setAllowFileAccess(false);
  game.getSettings().setTextZoom(100);
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  setContentView(game);
  game.loadUrl("file:///android_asset/index.html");
 }
 @Override public void onWindowFocusChanged(boolean focus){
  super.onWindowFocusChanged(focus);
  if(focus)game.setSystemUiVisibility(5894);
 }
 @Override protected void onPause(){game.evaluateJavascript("window.menu&&menu(true)",null);game.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();game.onResume();}
 @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}

// Gerçek APK'yı emülatörde dener: antrenman maçına girilebiliyor mu, dil değişince sayfa yenileniyor mu?
import {execSync} from 'node:child_process'
const sh=c=>execSync(c,{encoding:'utf8'}),bek=n=>new Promise(r=>setTimeout(r,n)),P='com.iskele.firin'
async function dene(apk){try{sh('adb uninstall '+P)}catch{};sh('adb install '+apk);sh(`adb shell am start -n ${P}/.MainActivity`);let w,no=0;const c={}
  for(let i=0;i<60;i++){await bek(2000);try{const pid=sh('adb shell pidof '+P).trim();sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);const l=await(await fetch('http://127.0.0.1:9222/json')).json();const t=l.find(x=>x.url.includes('index.html'));if(!t)continue;w=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,x)=>{w.onopen=r;w.onerror=x});break}catch{}}
  w.onmessage=e=>{const m=JSON.parse(e.data);c[m.id]?.(m.result)}
  const js=x=>Promise.race([new Promise(r=>{c[++no]=r;w.send(JSON.stringify({id:no,method:'Runtime.evaluate',params:{expression:x,returnByValue:true}}))}).then(r=>r?.result?.value),bek(15000)])
  const ol=async(x,s)=>{for(let t=Date.now();Date.now()-t<s*1000;){if(await js(x))return true;await bek(1000)}return false}
  console.log(apk,'menü',await ol("!!document.querySelector('.dilg')",120));await js("document.querySelector('[data-a=basla]').click()");await bek(1500)
  await js("window.__iz=1;document.querySelector('nav [data-v=arena]').click();document.querySelector('[data-a=antrenman][data-v=\"0\"]').click()")
  const mac=await ol("!window.__iz&&!!document.querySelector('#mh')&&!document.querySelector('#mh').hidden",60);console.log(apk,'MAÇA GİRDİ:',mac);if(mac)await ol("document.querySelector('#pat').hidden",40);await bek(3000);if(mac){await js("window.__k=0;(function f(){__k++;requestAnimationFrame(f)})();window.__z=performance.now();1");await bek(8000);console.log(apk,'kare/sn',await js('Math.round(__k/(performance.now()-__z)*10000)/10'))}sh(`adb exec-out screencap -p > ${apk}.png`)
  if(mac){console.log(apk,'süre',await js("document.querySelector('#ms').textContent"));await js("document.querySelector('#mh [data-a=terk]').click();document.querySelector('#pm [data-e]').click()");console.log(apk,'sonuç ekranı',await ol("!!document.querySelector('.snc')",30));await js("document.querySelector('.snc [data-v=ana]').click()");console.log(apk,'menüye döndü',await ol("!!document.querySelector('.hero')",60),'geçmiş',await js("JSON.parse(localStorage.getItem('iskele-3d-2')).gecmis.length"))}
  w.close();return mac}
const e=await dene('eski.apk'),y=await dene('yeni.apk');console.log('ÖZET eski:',e,'yeni:',y);process.exit(y?0:1)

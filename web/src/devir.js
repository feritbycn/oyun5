// Sayfa yenilenirken kaydı window.name ile de taşır: bazı WebView sürümlerinde yenilemeden hemen önceki localStorage yazısı kaybolabiliyor.
const LS=['iskele-3d-2','iskele-3d-4','iskele-mac','iskele-mac-kayit','iskele-sonuclar','iskele-hesap'],SS=['iskele-sayfa','iskele-oyuncu','iskele-yukle']
try{if(window.name.startsWith('KI:')){const o=JSON.parse(window.name.slice(3));window.name='';if(Date.now()-o.z<6e4)for(const [d,l] of [[localStorage,o.l],[sessionStorage,o.s]])for(const k in l)l[k]===null?d.removeItem(k):d.setItem(k,l[k])}}catch{}
export function yenile(){try{const a=(d,k)=>Object.fromEntries(k.map(q=>[q,d.getItem(q)]));window.name='KI:'+JSON.stringify({z:Date.now(),l:a(localStorage,LS),s:a(sessionStorage,SS)})}catch{}setTimeout(()=>location.reload(),120)}

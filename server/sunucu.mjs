import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {vtAc} from './vt.mjs'
import {oyunKur,Hata} from './oyun.mjs'
import {yonetimKur} from './yonetim.mjs'
import {googleKur} from './google.mjs'
const K=path.dirname(fileURLToPath(import.meta.url))
export function baslat({port=8090,adres='127.0.0.1',veri=path.join(K,'veri'),dogrula,simdi,sessiz}={}){
  fs.mkdirSync(veri,{recursive:true,mode:0o700});const V=vtAc(path.join(veri,'kurabiye.db')),oy=oyunKur(V,{simdi,dogrula:dogrula===undefined?googleKur(process.env.GOOGLE_HESAP||path.join(veri,'google.json'),'com.iskele.firin'):dogrula}),yon=yonetimKur(V,oy,{klasor:path.join(veri,'yedek'),simdi})
  if(yon.ilk&&!sessiz){fs.writeFileSync(path.join(veri,'ILK-PAROLA.txt'),yon.ilk+'\n',{mode:0o600});console.log('Yönetim parolası veri/ILK-PAROLA.txt dosyasında. Girince değiştir.')}
  oy.botHazirla();oy.tik();const s1=setInterval(()=>{try{oy.tik()}catch(e){console.error(e)}},5000),s2=setInterval(()=>{try{yon.yedekAl()}catch(e){console.error(e)}},864e5);s1.unref();s2.unref()
  const say=new Map();setInterval(()=>say.clear(),1e4).unref()
  const sun=http.createServer(async(q,r)=>{
    const ipler=String(q.headers['x-forwarded-for']||'').split(','),ip=(['127.0.0.1','::1','::ffff:127.0.0.1'].includes(q.socket.remoteAddress)&&ipler.at(-1).trim())||q.socket.remoteAddress
    const yaz=(k,o,h={})=>{const b=typeof o==='string'||Buffer.isBuffer(o)?o:JSON.stringify(o);r.writeHead(k,{'content-type':'application/json; charset=utf-8','x-content-type-options':'nosniff','cache-control':'no-store',...h});r.end(b)}
    try{
      const u=new URL(q.url,'http://x'),api=u.pathname==='/api';const cors=api?{'access-control-allow-origin':'*','access-control-allow-headers':'content-type,authorization','access-control-allow-methods':'POST'}:{}
      if(q.method==='OPTIONS')return yaz(204,'',cors)
      const n=(say.get(ip)||0)+1;say.set(ip,n);if(n>150)return yaz(429,{hata:'cok_sik'},cors)
      if(q.method==='GET'){if(u.pathname==='/saglik')return yaz(200,{ok:1});if(['/yonetim','/yonetim/'].includes(u.pathname))return yaz(200,fs.readFileSync(path.join(K,'yonetim.html')),{'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';connect-src 'self';img-src data:;frame-ancestors 'none';base-uri 'none';form-action 'none'",'x-frame-options':'DENY','referrer-policy':'no-referrer'})
        const dv=/^\/a\/(PK-\d{6})$/.exec(u.pathname);if(dv)return yaz(200,`<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Kurabiye İskelesi</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#0f1938;color:#fff;font:700 18px system-ui;padding:24px}b{display:block;font-size:40px;color:#f0bd4a;margin:14px}a{display:inline-block;background:#f0bd4a;color:#2a1c04;border-radius:16px;padding:16px 26px;text-decoration:none}</style><p>Kurabiye İskelesi arkadaşlık kodu</p><b>${dv[1]}</b><p><a href="kurabiye://ekle/${dv[1]}">Oyunda aç</a></p></html>`,{'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none';style-src 'unsafe-inline'"})
        return yaz(404,{hata:'yok'})}
      if(q.method!=='POST'||!['/api','/yonetim/api'].includes(u.pathname))return yaz(404,{hata:'yok'},cors)
      let g='';for await(const p of q){g+=p;if(g.length>4e5)return yaz(413,{hata:'buyuk'},cors)}
      let o;try{o=JSON.parse(g)}catch{return yaz(400,{hata:'veri'},cors)}if(!o||typeof o!=='object')return yaz(400,{hata:'veri'},cors)
      if(api){if(o.i==='kayit'){const k='k'+ip,m=(say.get(k)||0)+1;say.set(k,m);if(m>5)throw new Hata('cok_sik');return yaz(200,oy.kayit(o),cors)}
        const p=oy.kim(String(q.headers.authorization||'').replace('Bearer ',''));if(!Object.hasOwn(oy.I,o.i))throw new Hata('islem');return yaz(200,await oy.I[o.i](p,o),cors)}
      if(q.headers['x-kurabiye']!=='1')return yaz(403,{hata:'istek'})   // çapraz site isteği engeli
      const c=/(?:^|; )yk=([\w-]+)/.exec(q.headers.cookie||'')?.[1],guv=q.headers['x-forwarded-proto']==='https'?'; Secure':''
      if(o.i==='giris')return yaz(200,{ok:1},{'set-cookie':`yk=${yon.giris(o.parola,ip)}; HttpOnly; SameSite=Strict; Path=/yonetim; Max-Age=43200${guv}`})
      if(!yon.yetki(c))return yaz(401,{hata:'giris'});if(o.i==='cikis'){yon.cikis(c);return yaz(200,{ok:1})}
      return yaz(200,yon.calis(o.i,o))
    }catch(e){const b=e instanceof Hata;if(!b)console.error(e);if(!r.headersSent)yaz(b?(e.message==='giris'?401:400):500,{hata:b?e.message:'sunucu'},{'access-control-allow-origin':q.url.startsWith('/api')?'*':'null'})}})
  return new Promise(t=>sun.listen(port,adres,()=>t({port:sun.address().port,V,oy,yon,kapat:()=>{clearInterval(s1);clearInterval(s2);sun.close();sun.closeAllConnections();V.db.close()}})))}
if(process.argv[1]===fileURLToPath(import.meta.url)){const s=await baslat({port:+process.env.PORT||8090,adres:process.env.ADRES||'127.0.0.1'});console.log('Kurabiye sunucusu hazır: '+s.port)}

// Google Play satın alma doğrulaması. Servis hesabı JSON dosyası yoksa null döner; o zaman fişler "bekliyor" kalır.
import fs from 'node:fs'
import {createSign} from 'node:crypto'
export function googleKur(dosya,paket){
  if(!dosya||!fs.existsSync(dosya))return null
  const h=JSON.parse(fs.readFileSync(dosya,'utf8')),b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let tok='',bit=0
  const jeton=async()=>{if(Date.now()<bit)return tok;const z=Math.floor(Date.now()/1000),g=b({alg:'RS256',typ:'JWT'})+'.'+b({iss:h.client_email,scope:'https://www.googleapis.com/auth/androidpublisher',aud:'https://oauth2.googleapis.com/token',iat:z,exp:z+3600}),i=createSign('RSA-SHA256').update(g).sign(h.private_key,'base64url');const r=await(await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion='+g+'.'+i})).json();tok=r.access_token;bit=Date.now()+33e5;return tok}
  return async(urun,fis)=>{const r=await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${paket}/purchases/products/${encodeURIComponent(urun)}/tokens/${encodeURIComponent(fis)}`,{headers:{authorization:'Bearer '+await jeton()}});if(r.status>=500||r.status===401||r.status===403)throw new Error('google '+r.status);return r.ok&&(await r.json()).purchaseState===0}}

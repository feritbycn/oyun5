// npm install && npm run build  ->  app/src/main/assets/index.html
import {build} from 'esbuild';import fs from 'fs'
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',loader:{'.css':'text'},target:'es2019',define:{__THUMB__:'THUMB$'},banner:{js:'const THUMB$='+JSON.stringify(Object.fromEntries(fs.readdirSync('thumbs').map(n=>[n.replace('.webp',''),'data:image/webp;base64,'+fs.readFileSync('thumbs/'+n).toString('base64')])))+';'},write:false,legalComments:'none',charset:'utf8'})
const f=n=>fs.readFileSync('node_modules/@fontsource/baloo-2/files/baloo-2-'+n+'-800-normal.woff2').toString('base64')
const h=fs.readFileSync('src/index.html','utf8').replace('__F1__',()=>f('latin')).replace('__F2__',()=>f('latin-ext')).replace('__JS__',()=>r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
fs.writeFileSync('../app/src/main/assets/index.html',h);console.log((h.length/1e6).toFixed(2)+' MB')

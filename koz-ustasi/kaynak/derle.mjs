// Tek dosyalık oyunu üretir: ../index.html ve Android varlığı. Test için: node derle.mjs --deneme dosya.html
import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('.', import.meta.url)), i = process.argv.indexOf('--deneme');
const r = await build({ entryPoints: [dir + 'main.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'chrome100', loader: { '.wav': 'binary' }, define: { __TEST__: String(i > 0) }, legalComments: 'inline', charset: 'utf8' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = readFileSync(dir + 'template.html', 'utf8').replace('<!--SCRIPT-->', () => '<script>' + js + '</script>');
if (i > 0) writeFileSync(process.argv[i + 1], html);
else { const a = dir + '../android/app/src/main/assets/'; mkdirSync(a, { recursive: true }); writeFileSync(dir + '../index.html', html); writeFileSync(a + 'index.html', html); }
console.log((html.length / 1e6).toFixed(2) + ' MB');

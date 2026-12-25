// Bütün dokular kodla üretilir; dışarıdan görsel yüklenmez.
import * as THREE from 'three';
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function tex(c, { srgb = true, repeat = 1, clamp = false } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (!clamp) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; return t;
}
function normal(c, strength) {
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data;
  return canvas(w, h, g => {
    const o = g.createImageData(w, h), d = o.data, v = (x, y) => s[(((y + h) % h) * w + (x + w) % w) * 4] / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (v(x - 1, y) - v(x + 1, y)) * strength, ny = (v(x, y + 1) - v(x, y - 1)) * -strength, l = 1 / Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
      d[i] = (nx * l * .5 + .5) * 255; d[i + 1] = (ny * l * .5 + .5) * 255; d[i + 2] = (l * .5 + .5) * 255; d[i + 3] = 255;
    }
    g.putImageData(o, 0, 0);
  });
}
const grain = (g, w, h, n, a, dark = '0,0,0') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? dark : '255,255,255'},${rnd() * a})`; const r = 1 + rnd() * 2; g.fillRect(rnd() * w, rnd() * h, r, r); } };
const blotch = (g, w, h, n, rgb, a) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = w * (.05 + rnd() * .15);
  for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); } } };
const gray = v => `rgb(${v},${v},${v})`;

function tiles(n, colors, grout, repeat, rough = [.35, .85]) {
  const S = 1024, k = S / n, gap = S / 170, cells = []; for (let i = 0; i < n * n; i++) cells.push(rnd());
  const each = fn => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) fn(i * k + gap / 2, j * k + gap / 2, k - gap, cells[j * n + i]); };
  const map = canvas(S, S, g => { g.fillStyle = grout; g.fillRect(0, 0, S, S); each((x, y, s, r) => { g.fillStyle = colors[Math.floor(r * colors.length)]; g.beginPath(); g.roundRect(x, y, s, s, 5); g.fill(); }); blotch(g, S, S, 26, '90,55,30', .07); grain(g, S, S, 16000, .06); });
  const hgt = canvas(S, S, g => { g.fillStyle = '#333'; g.fillRect(0, 0, S, S); each((x, y, s, r) => { g.fillStyle = gray(205 + r * 40); g.beginPath(); g.roundRect(x, y, s, s, 7); g.fill(); }); });
  const rgh = canvas(S, S, g => { g.fillStyle = gray(rough[1] * 255); g.fillRect(0, 0, S, S); each((x, y, s, r) => { g.fillStyle = gray((rough[0] + r * .12) * 255); g.fillRect(x, y, s, s); }); blotch(g, S, S, 30, '255,255,255', .12); });
  return { map: tex(map, { repeat }), normalMap: tex(normal(hgt, 1.6), { srgb: false, repeat }), roughnessMap: tex(rgh, { srgb: false, repeat }) };
}
export const terrace = () => tiles(4, ['#c98f63', '#d09a6e', '#c4875c', '#d6a379', '#bd8157'], '#8d6a50', .42, [.42, .9]);
export const coldTile = () => tiles(5, ['#c3d8e4', '#cde0ea', '#b8d0de'], '#8ba6b5', .5, [.18, .7]);
export function wood(a = '#8a5230', b = '#5d3219', repeat = .5) {
  const S = 1024; const paint = (g, col) => {
    for (let j = 0; j < 4; j++) { const y = j * S / 4; g.save(); g.beginPath(); g.rect(0, y, S, S / 4); g.clip(); g.fillStyle = col ? a : '#bbb'; g.fillRect(0, y, S, S / 4);
      for (let i = 0; i < 46; i++) { const yy = y + rnd() * S / 4, am = 2 + rnd() * 7; g.strokeStyle = col ? b : '#777'; g.globalAlpha = .08 + rnd() * .3; g.lineWidth = .7 + rnd() * 3; g.beginPath(); for (let x = 0; x <= S; x += 32) g.lineTo(x, yy + Math.sin(x / S * Math.PI * 2 + i) * am); g.stroke(); }
      g.globalAlpha = 1; g.restore(); g.fillStyle = col ? '#2a1509' : '#111'; g.fillRect(0, y, S, 5); } };
  const map = canvas(S, S, g => { paint(g, true); grain(g, S, S, 6000, .06); }), h = canvas(S, S, g => paint(g, false));
  return { map: tex(map, { repeat }), normalMap: tex(normal(h, 1.2), { srgb: false, repeat }) };
}
export function brick(repeat = .5) {
  const S = 1024, rows = 16, cols = 6, bh = S / rows, bw = S / cols, cs = ['#a4543a', '#b0614a', '#964730', '#a95b3e', '#8b4130'];
  const each = (g, f) => { for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const o = (j % 2) * bw / 2; f(i * bw + o + 3, j * bh + 3, bw - 6, bh - 6, (j * 7 + ((i + cols) % cols) * 13) % 5); } };
  const map = canvas(S, S, g => { g.fillStyle = '#b9aa9b'; g.fillRect(0, 0, S, S); each(g, (x, y, w, h, k) => { g.fillStyle = cs[k]; g.fillRect(x, y, w, h); }); blotch(g, S, S, 20, '30,10,5', .13); grain(g, S, S, 26000, .13); });
  const h = canvas(S, S, g => { g.fillStyle = '#555'; g.fillRect(0, 0, S, S); each(g, (x, y, w, h, k) => { g.fillStyle = gray(190 + k * 12); g.fillRect(x, y, w, h); }); grain(g, S, S, 16000, .2); });
  return { map: tex(map, { repeat }), normalMap: tex(normal(h, 1.6), { srgb: false, repeat }) };
}
export function rough(base, n, a, repeat) { const S = 512, c = canvas(S, S, g => { g.fillStyle = base; g.fillRect(0, 0, S, S); blotch(g, S, S, 24, '20,20,20', .09); blotch(g, S, S, 18, '255,255,255', .07); grain(g, S, S, n, a); }); return { map: tex(c, { repeat }) }; }
export function brushed() { const S = 512, c = canvas(S, S, g => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},.06)`; g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},.09)`; g.fillRect(0, rnd() * S, S, 1); } }); return { roughnessMap: tex(c, { srgb: false, repeat: 1 }) }; }
export function windows() {
  const S = 512, lit = []; for (let i = 0; i < 48; i++) lit.push(rnd());
  const f = night => canvas(S, S, g => { g.fillStyle = night ? '#000' : '#fff'; g.fillRect(0, 0, S, S); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * S / 6 + 17, y = j * S / 6 + 13, r = lit[j * 6 + i]; if (night) { if (r > .45) { g.fillStyle = r > .8 ? '#ffe2a8' : '#ffb868'; g.fillRect(x, y, 50, 58); } } else { g.fillStyle = '#e9e3da'; g.fillRect(x - 5, y - 5, 60, 70); const q = g.createLinearGradient(x, y, x + 50, y + 58); q.addColorStop(0, '#5c7a90'); q.addColorStop(.5, '#2e4556'); q.addColorStop(1, '#445f73'); g.fillStyle = q; g.fillRect(x, y, 50, 58); g.fillStyle = '#d8d1c6'; g.fillRect(x + 23, y, 4, 58); } } });
  return { map: tex(f(false), { repeat: 1 / 9 }), emissiveMap: tex(f(true), { repeat: 1 / 9 }) };
}
export function steakTop() {
  const S = 512; return tex(canvas(S, S, g => {
    const q = g.createRadialGradient(S * .45, S * .4, 20, S / 2, S / 2, S * .6); q.addColorStop(0, '#c93a3c'); q.addColorStop(1, '#94191f'); g.fillStyle = q; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '80,5,12' : '235,95,90'},.13)`; g.lineWidth = 1 + rnd() * 2; const x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + rnd() * 22, y + 8 + rnd() * 12); g.stroke(); }
    g.lineCap = 'round'; for (let i = 0; i < 22; i++) { let x = rnd() * S, y = rnd() * S, a = rnd() * 6; g.strokeStyle = `rgba(255,226,210,${.45 + rnd() * .45})`; for (let k = 0; k < 9; k++) { g.lineWidth = 1 + rnd() * 6 * (1 - k / 10); g.beginPath(); g.moveTo(x, y); a += (rnd() - .5) * 1.1; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); g.stroke(); } }
  }), { clamp: true });
}
export function embers() {
  const S = 512; return tex(canvas(S, S, g => { g.fillStyle = '#1a0500'; g.fillRect(0, 0, S, S); for (let i = 0; i < 240; i++) { const x = rnd() * S, y = rnd() * S, r = 14 + rnd() * 26, h = rnd(); const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, h > .35 ? '#ffb24a' : '#4a1408'); q.addColorStop(.55, h > .35 ? '#f04a08' : '#240a05'); q.addColorStop(1, 'rgba(20,3,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }));
}
export const glow = (inner, outer) => tex(canvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, inner); q.addColorStop(.35, outer); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), { clamp: true });
export const smoke = () => tex(canvas(128, 128, g => { for (let i = 0; i < 26; i++) { const x = 64 + (rnd() - .5) * 60, y = 64 + (rnd() - .5) * 60, r = 14 + rnd() * 20, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } }), { clamp: true });
export const flame = () => tex(canvas(128, 256, g => { const q = g.createRadialGradient(64, 190, 4, 64, 150, 110); q.addColorStop(0, 'rgba(255,240,180,1)'); q.addColorStop(.3, 'rgba(255,150,30,.85)'); q.addColorStop(.7, 'rgba(230,50,5,.35)'); q.addColorStop(1, 'rgba(120,10,0,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(64, 0); g.bezierCurveTo(74, 90, 126, 130, 112, 200); g.quadraticCurveTo(100, 252, 64, 254); g.quadraticCurveTo(28, 252, 16, 200); g.bezierCurveTo(4, 130, 60, 100, 64, 0); g.fill(); }), { clamp: true });
export function sign(text, w, h, draw) { return tex(canvas(w, h, draw), { clamp: true }); }

import * as THREE from 'three';
import { Sim, STATIONS, PADS, EASY_LEVELS } from './sim.js';
import * as T from './textures.js';
import { Batch, Human, humanGeo, burgerGeo, steakGeo, pattyGeo, cashGeo, part, merge, box, cyl, ball } from './models.js';
import { audio, unlock, suspend, play } from './ses.js';
const $ = id => document.getElementById(id), KEY = 'koz-ustasi-v3', { sin, cos, min, max, PI, abs, floor } = Math, rnd = T.rnd;
const lerp = THREE.MathUtils.lerp, cl = THREE.MathUtils.clamp;

// ---- Kayıt ----
let saved = null, quality = 'auto';
try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); for (const k of ['koz-ustasi-v1', 'koz-ustasi-v2']) localStorage.removeItem(k); } catch {}
if (saved) { audio.muted = !!saved.mute; quality = saved.quality || 'auto'; }
const sim = new Sim(saved, onEvent);
function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...sim.data(), mute: audio.muted, quality })); } catch {} }

// ---- Çizici ----
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 1, 130); scene.fog = new THREE.Fog(0xffffff, 34, 78);
const hemi = new THREE.HemisphereLight(0xffffff, 0x806a58, 1), sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 5, far: 55 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(hemi, sun, sun.target);
const fireLight = new THREE.PointLight(0xff7a2a, 12, 7, 1.8), shopLight = new THREE.PointLight(0xffc98a, 0, 15, 1.4); fireLight.position.set(-.35, 1.9, .5); shopLight.position.set(1.8, 4, -2.6); scene.add(fireLight, shopLight);

// Yansımalar için gökyüzü
const envScene = new THREE.Scene(), envMat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, g: { value: new THREE.Color(0x6b5a4c) }, s: { value: new THREE.Vector3() }, c: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 d;uniform vec3 a,b,g,s,c;void main(){vec3 n=normalize(d);vec3 k=mix(b,a,smoothstep(0.,.7,n.y));k=mix(k,g,smoothstep(.04,-.12,n.y));float q=max(dot(n,normalize(s)),0.);k+=c*(pow(q,220.)*24.+pow(q,9.)*.6);k+=vec3(1.)*step(.93,sin(n.x*7.)*sin(n.z*6.))*step(.45,n.y)*.8;gl_FragColor=vec4(k,1.);}' });
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), envMat));
const pmrem = new THREE.PMREMGenerator(renderer); let envRT;
const MOODS = [
  { bg: 0xc9d8dd, sky: 0x5f9fd8, hor: 0xe6eef0, sun: 0xfff0d8, si: 3.1, dir: [9, 17, 7], h: .55, env: .55, night: 0, exp: 1.02 },
  { bg: 0xe3b18d, sky: 0x7d8fc4, hor: 0xffc08a, sun: 0xffb877, si: 3.2, dir: [13, 11, 6], h: .5, env: .5, night: .45, exp: 1.05 },
  { bg: 0x26344f, sky: 0x1d2c55, hor: 0x53618a, sun: 0xa9c2ff, si: 1.25, dir: [7, 16, 9], h: .75, env: .6, night: 1, exp: 1.18 },
];
let mood = -1, nightK = 0; const glowMats = [];
function setMood() {
  const i = floor((sim.s.level - 1) / 3) % 3; if (i === mood) return; mood = i; const m = MOODS[i]; nightK = m.night;
  scene.background = new THREE.Color(m.bg); scene.fog.color.set(m.bg); sun.color.set(m.sun); sun.intensity = m.si; sun.userData.d = new THREE.Vector3(...m.dir).normalize().multiplyScalar(28);
  hemi.color.set(m.hor); hemi.intensity = m.h; shopLight.intensity = 34 * m.night; renderer.toneMappingExposure = m.exp;
  const u = envMat.uniforms; u.a.value.set(m.sky); u.b.value.set(m.hor); u.s.value.set(...m.dir); u.c.value.set(m.sun);
  const old = envRT; envRT = pmrem.fromScene(envScene, .02); scene.environment = envRT.texture; scene.environmentIntensity = m.env; old?.dispose();
  for (const [mat, d, n] of glowMats) mat.emissiveIntensity = lerp(d, n, m.night);
}

// ---- Malzemeler ----
const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, ...o });
const ns = v => new THREE.Vector2(v, v);
const M = {
  floor: std({ ...T.terrace(), roughness: 1, normalScale: ns(.7) }), cold: std({ ...T.coldTile(), roughness: 1, normalScale: ns(.6) }), wood: std({ ...T.wood(), roughness: .62, normalScale: ns(.5) }),
  brick: std({ ...T.brick(.45), roughness: .95 }), plain: std({ roughness: .62 }), matte: std({ roughness: .92 }), steel: std({ ...T.brushed(), color: 0xd4d9dc, metalness: 1, roughness: .55 }), dark: std({ color: 0x33363a, metalness: .8, roughness: .5 }),
  enamel: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, metalness: .1, clearcoat: 1, clearcoatRoughness: .12 }), stone: std({ ...T.rough('#e8e2d8', 9000, .16, .5), roughness: .28 }),
  asphalt: std({ ...T.rough('#53565a', 16000, .28, .18), roughness: .96 }), paving: std({ ...T.rough('#aaa59d', 12000, .16, .3), roughness: .9 }), grass: std({ ...T.rough('#5f8440', 24000, .22, .35), roughness: 1 }),
  city: std({ ...T.windows(), roughness: .8, emissive: 0xffffff }), bulb: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffb85c }), human: std({ roughness: .72 }),
};
glowMats.push([M.city, 0, 1.5], [M.bulb, .5, 5]);

// ---- Mekân ----
const st = new Batch(scene), Z0 = -8.4, Z1 = 6, X0 = -9.4, X1 = 5.9, STREET = -6;
const w = { cream: '#efe2cf', green: '#23564a', red: '#b8432c', char: '#2b2f33' };
{ // zemin ve bina
  st.add(M.floor, box(X1 + 5, .3, Z1 - Z0, .02), '#fff', { p: [(X1 - 5) / 2, -.15, (Z1 + Z0) / 2] });
  st.add(M.cold, box(X0 * -1 - 5, .3, Z1 - Z0, .02), '#fff', { p: [(X0 - 5) / 2, -.152, (Z1 + Z0) / 2] });
  st.add(M.brick, box(X1 - X0, 5.7, Z1 - Z0, .02), '#fff', { p: [(X0 + X1) / 2, -3.16, (Z1 + Z0) / 2] });
  st.add(M.plain, box(X1 - X0 + .35, .3, Z1 - Z0 + .35, .06), w.cream, { p: [(X0 + X1) / 2, -.42, (Z1 + Z0) / 2] });
  // ön cephe pencereleri ve vitrin
  for (let i = 0; i < 6; i++) { const x = X0 + 1.6 + i * 2.42; st.add(M.plain, box(1.7, 1.9, .14, .04), w.cream, { p: [x, -2.1, Z1 + .03] }); st.add(M.enamel, box(1.46, 1.66, .06, .02), '#27404d', { p: [x, -2.1, Z1 + .1] }); st.add(M.plain, box(.06, 1.66, .1, .01), w.cream, { p: [x, -2.1, Z1 + .1] }); st.add(M.enamel, box(1.9, 1.7, .08, .02), '#1d3038', { p: [x, -4.75, Z1 + .05] });
    for (let k = 0; k < 6; k++) st.add(M.matte, box(.35, .05, .95, .02), k % 2 ? w.cream : w.red, { p: [x - .875 + k * .35, -3.55, Z1 + .5], r: [.42, 0, 0] }); }
  for (let i = 0; i < 5; i++) { const z = Z0 + 1.6 + i * 2.9; if (abs(z - 1.2) < 1.9) continue; st.add(M.plain, box(.14, 1.9, 1.5, .04), w.cream, { p: [X1 + .03, -2.1, z] }); st.add(M.enamel, box(.06, 1.66, 1.26, .02), '#27404d', { p: [X1 + .1, -2.1, z] }); }
  // korkuluklar: cam panel + ahşap küpeşte
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe7ea, transparent: true, opacity: .22, roughness: .06, metalness: 0, vertexColors: true, depthWrite: false }); M.glass = glass;
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = max(1, Math.round(L / 1.7)), r = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; st.add(M.wood, box(L + .12, .08, .15, .03), '#fff', { p: [cx, .93, cz], r: [0, r, 0] }); st.add(glass, box(L, .72, .025, .005), '#fff', { p: [cx, .48, cz], r: [0, r, 0] }); for (let i = 0; i <= n; i++) st.add(M.dark, box(.06, .92, .06, .01), '#fff', { p: [lerp(x0, x1, i / n), .46, lerp(z0, z1, i / n)] }); };
  rail(X0 + .1, Z1 - .1, X1 - .1, Z1 - .1); rail(X1 - .1, Z1 - .1, X1 - .1, 2.65); rail(X1 - .1, -.25, X1 - .1, Z0 + .3); rail(X0 + .1, Z0 + .3, X0 + .1, Z1 - .1);
  // arka cephe
  st.add(M.matte, box(X1 + 5, 3.6, .3, .04), '#30463f', { p: [(X1 - 5) / 2, 1.8, Z0 + .15] }); st.add(M.wood, box(X1 + 5, 1.1, .1, .02), '#fff', { p: [(X1 - 5) / 2, .55, Z0 + .35] });
  st.add(M.matte, box(4.3, 3.6, .3, .04), '#dfe9ec', { p: [-7.2, 1.8, Z0 + .15] });
  for (let i = 0; i < 26; i++) st.add(M.matte, box(.42, .05, 1.35, .02), i % 2 ? '#f4ead9' : w.red, { p: [-4.85 + i * .42, 3.05, Z0 + .85], r: [.34, 0, 0] });
  // et reyonu ayırıcı ve soğutucu
  st.add(M.plain, box(.18, .1, Z1 - Z0 - .4, .03), w.cream, { p: [-5, .03, (Z0 + Z1) / 2] });
  for (const z of [-5.7, 3.1]) { st.add(M.steel, box(4.2, .55, .12, .03), '#fff', { p: [-7.2, .28, z] }); }
  st.add(M.steel, box(3.6, 2.5, 1.1, .08), '#fff', { p: [-7.2, 1.25, Z0 + .95] }); for (const x of [-8.05, -6.35]) { st.add(M.enamel, box(1.6, 2.1, .06, .03), '#d9eef4', { p: [x, 1.2, Z0 + 1.52] }); st.add(M.dark, box(.05, .8, .09, .02), '#fff', { p: [x + (x < -7.2 ? .65 : -.65), 1.25, Z0 + 1.58] }); }
}
{ // tezgâh
  const x = 2, z = -3.75; st.add(M.wood, box(6.2, .92, .85, .03), '#fff', { p: [x, .46, z] }); for (let i = 0; i < 9; i++) st.add(M.wood, box(.05, .8, .05, .01), '#c48a5b', { p: [x - 2.8 + i * .7, .46, z + .43] });
  st.add(M.stone, box(6.5, .09, 1.08, .035, 3), '#fff', { p: [x, .965, z] }); st.add(M.dark, box(6.1, .1, .75, .01), '#fff', { p: [x, .05, z] });
  st.add(M.dark, box(.5, .06, .4, .02), '#fff', { p: [-.55, 1.04, z] }); st.add(M.dark, box(.05, .22, .05, .01), '#fff', { p: [-.55, 1.15, z] }); st.add(M.dark, box(.62, .42, .05, .03), '#fff', { p: [-.55, 1.4, z], r: [-.25, 0, 0] });
  st.add(M.plain, box(.55, .35, .02, .015), '#6fd0a8', { p: [-.55, 1.405, z + .03], r: [-.25, 0, 0] });
  // ısı lambaları
  for (const i of [1.2, 2.4, 3.6]) { st.add(M.dark, cyl(.012, .012, .9, 6), '#fff', { p: [i, 2.55, z] }); st.add(M.enamel, new THREE.CylinderGeometry(.05, .2, .2, 20, 1, false), w.red, { p: [i, 2.08, z] }); st.add(M.bulb, ball(.075, 12, 8), '#fff', { p: [i, 1.97, z] }); }
  st.add(M.dark, box(3.4, .05, .05, .01), '#fff', { p: [2.4, 3, z] }); for (const i of [.75, 4.05]) st.add(M.dark, box(.05, 2.05, .05, .01), '#fff', { p: [i, 1.99, z] });
}
const G = [-.4, .5]; const emberMat = new THREE.MeshStandardMaterial({ color: 0x1a0a05, emissive: 0xffffff, emissiveMap: T.embers(), emissiveIntensity: 1.2, roughness: 1 });
{ // ızgara
  const [x, z] = G, blue = '#1f6f86', b = (m, g, c, p, r) => st.add(m, g, c, { p: [x + p[0], p[1], z + p[2]], r });
  b(M.enamel, box(1.9, .72, 1.15, .07, 3), blue, [0, .52, 0]); b(M.dark, box(1.7, .16, .98, .03), '#fff', [0, .08, 0]);
  for (const d of [-1, 1]) { b(M.steel, box(1.96, .1, .1, .03), '#fff', [0, .92, d * .55]); b(M.steel, box(.1, .1, 1.1, .03), '#fff', [d * .93, .92, 0]); }
  const e = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1), emberMat); e.rotation.x = -PI / 2; e.position.set(x, .885, z); scene.add(e);
  for (let i = 0; i < 12; i++) b(M.dark, cyl(.014, .014, 1.05, 8), '#fff', [-.82 + i * .149, .955, 0], [PI / 2, 0, 0]);
  for (const d of [-.45, .45]) b(M.steel, box(.7, .42, .03, .02), '#fff', [d, .5, .585]); for (const d of [-.45, .45]) b(M.dark, box(.4, .035, .05, .015), '#fff', [d, .63, .62]);
  for (let i = 0; i < 4; i++) b(M.dark, cyl(.045, .05, .05, 14), '#fff', [-.6 + i * .4, .8, .6], [PI / 2, 0, 0]);
  // davlumbaz
  b(M.steel, new THREE.CylinderGeometry(.28, 1.05, .5, 4, 1, false), '#fff', [0, 2.75, -.55], [0, PI / 4, 0]); b(M.steel, box(.4, 1.1, .4, .02), '#fff', [0, 3.4, -.55]); for (const d of [-.85, .85]) b(M.dark, box(.05, 2.5, .05, .01), '#fff', [d, 1.27, -.62]);
  // servis masası
  b(M.steel, box(1.0, .06, 1.1, .02), '#fff', [1.42, .88, 0]); b(M.steel, box(.9, .04, 1, .01), '#fff', [1.42, .3, 0]); for (const i of [-1, 1]) for (const k of [-1, 1]) b(M.steel, cyl(.025, .025, .88, 8), '#fff', [1.42 + i * .42, .44, k * .47]);
}
{ // asansör rayları
  for (const z of [-.05, 2.45]) { st.add(M.steel, box(.1, 8.6, .1, .01), '#fff', { p: [X1 + .22, -1.6, z] }); st.add(M.enamel, box(.34, .3, .3, .05), '#e0a322', { p: [X1 + .3, 2.75, z] }); st.add(M.dark, cyl(.13, .13, .4, 18), '#fff', { p: [X1 + .5, 2.75, z], r: [0, 0, PI / 2] }); }
  st.add(M.steel, box(.12, .12, 2.7, .02), '#fff', { p: [X1 + .22, 2.72, 1.2] });
}
// asansör platformu
const lift = new THREE.Group(); scene.add(lift); lift.position.set(X1 + 1.35, 0, 1.2);
{ const b = new Batch(lift); b.add(M.wood, box(2, .1, 2.3, .03), '#fff', { p: [0, -.05, 0] }); for (const d of [-1, 1]) { b.add(M.dark, box(2.1, .16, .1, .03), '#fff', { p: [0, -.05, d * 1.18] }); b.add(M.steel, box(1.9, .05, .05, .02), '#fff', { p: [0, .85, d * 1.16] }); for (const k of [-.9, .9]) b.add(M.steel, box(.05, .9, .05, .01), '#fff', { p: [k, .42, d * 1.16] }); } b.add(M.enamel, box(.1, .16, 2.4, .03), '#e0a322', { p: [1.03, -.05, 0] }); b.flush(); }
const ropes = [0, 1].map(i => { const m = new THREE.Mesh(cyl(.02, .02, 1, 6), new THREE.MeshStandardMaterial({ color: 0x2b2b2b })); m.position.set(X1 + .5, 0, 1.2 + (i ? 1.16 : -1.16)); scene.add(m); return m; });
// ışıklı tabela
{ const t = T.sign('', 1024, 256, g => { g.fillStyle = '#1b1512'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#ff8a35'; g.lineWidth = 8; g.strokeRect(16, 16, 992, 224); g.font = '900 132px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff6a10'; g.shadowBlur = 34; g.fillStyle = '#ffd9a0'; g.fillText('KÖZ USTASI', 512, 136); });
  const m = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, roughness: .4 }), s = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), m); s.position.set(1.4, 4.1, Z0 + .37); scene.add(s); glowMats.push([m, .5, 1.5]); st.add(M.dark, box(5.2, 1.45, .2, .05), '#fff', { p: [1.4, 4.1, Z0 + .24] }); }
{ // saksılar, varil masalar, ampuller
  const plant = (x, z, k = 1, y = 0) => { st.add(M.enamel, new THREE.CylinderGeometry(.27 * k, .19 * k, .5 * k, 20), '#d9cdbb', { p: [x, y + .25 * k, z] }); for (let i = 0; i < 16; i++) { const a = i * 2.4, t = .25 + (i % 4) * .2; st.add(M.matte, new THREE.ConeGeometry(.075 * k, .75 * k, 5), ['#3f6b35', '#4f8040', '#2f5a30'][i % 3], { p: [x + cos(a) * .17 * k * (1 + t), y + (.72 + (i % 3) * .08) * k, z + sin(a) * .17 * k * (1 + t)], r: [sin(a) * t, 0, -cos(a) * t], s: [1, 1, .4] }); } };
  plant(-4.4, 5.45); plant(5.35, 5.45); plant(5.3, 3.2, .85); plant(5.3, -2.95, .9); plant(-9, 5.5, .9); plant(-4.55, -7.6, 1.1); plant(5.4, -7.6, 1.1);
  // ampul dizisi
  const A = [[-4.8, 3.9, -7.6], [5.6, 3.9, -7.6]], B = [[-4.8, 3.6, -4.6], [5.6, 3.6, -4.6]]; for (const s of [A, B]) { for (let i = 0; i < 15; i++) { const t = i / 14, y = lerp(s[0][1], s[1][1], t) - sin(t * PI) * .55; st.add(M.bulb, ball(.06, 9, 7), '#fff', { p: [lerp(s[0][0], s[1][0], t), y - .08, s[0][2]] }); if (i) { const t0 = (i - 1) / 14, y0 = lerp(s[0][1], s[1][1], t0) - sin(t0 * PI) * .55, dx = (s[1][0] - s[0][0]) / 14; st.add(M.dark, cyl(.012, .012, Math.hypot(dx, y - y0), 5), '#fff', { p: [lerp(s[0][0], s[1][0], (t + t0) / 2), (y + y0) / 2, s[0][2]], r: [0, 0, PI / 2 + Math.atan2(y - y0, dx)] }); } } }
  for (const x of [-4.8, 5.6]) st.add(M.dark, cyl(.035, .035, 3.65, 8), '#fff', { p: [x, 1.8, -4.6] });
}
{ // sokak
  const p = (m, a, b, x, y, z, c = '#fff') => st.add(m, new THREE.BoxGeometry(a, .1, b), c, { p: [x, y, z] });
  p(M.asphalt, 150, 150, 0, STREET - .12, 0); p(M.paving, 26, 21, -1, STREET - .02, .2); p(M.paving, 34, 21, 36, STREET - .02, .2); p(M.paving, 34, 21, -38, STREET - .02, .2); p(M.paving, 120, 20, 0, STREET - .02, 32); p(M.paving, 120, 20, 0, STREET - .02, -31);
  p(M.grass, 11, 14, 28, STREET + .02, 1); p(M.grass, 60, 9, 0, STREET + .02, 30);
  for (let i = -12; i < 13; i++) { p(M.matte, 1.7, .16, i * 3.6, STREET - .06, 16.4, '#e8e4da'); p(M.matte, .16, 1.7, 15.6, STREET - .06, i * 3.6, '#e8e4da'); } for (let i = 0; i < 7; i++) p(M.matte, .55, 2.6, 13.1 + i * .9, STREET - .055, 12.4, '#e8e4da');
  p(M.matte, 3, 3.2, X1 + 1.7, STREET + .035, 1.2, '#e0a322'); p(M.dark, 2.6, 2.8, X1 + 1.7, STREET + .05, 1.2);
  const tree = (x, z, k) => { st.add(M.wood, cyl(.1 * k, .16 * k, 2.2 * k, 9), '#b89a80', { p: [x, STREET + 1.1 * k, z] }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .75 : 0, g = new THREE.IcosahedronGeometry(.85 * k, 2), P = g.attributes.position; for (let q = 0; q < P.count; q++) { const f = 1 + .13 * sin(P.getX(q) * 9 + i) * cos(P.getY(q) * 8) + .09 * sin(P.getZ(q) * 13); P.setXYZ(q, P.getX(q) * f, P.getY(q) * f, P.getZ(q) * f); } g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.array), 3)); g.normalizeNormals(); st.add(M.matte, g, ['#4f7a3a', '#5d8a43', '#416a33'][i % 3], { p: [x + cos(a) * r * k, STREET + (2.5 + (i % 3) * .55) * k, z + sin(a) * r * k] }); } };
  for (const [x, z, k] of [[10.7, 8.6, .95], [10.7, -5, 1], [-12.5, 9, 1], [-7, 9.6, .9], [24, 3, 1.2], [30, -3, 1.3], [-6, 27, 1.2], [4, 29, 1.3], [14, 28, 1.1], [21, 26, 1.2], [25, 9, 1]]) tree(x, z, k);
  const car = (x, z, r, c) => { const q = (m, g, k, a, b = [0, 0, 0]) => { const o = new THREE.Object3D(); o.position.set(x, STREET, z); o.rotation.y = r; const i = new THREE.Object3D(); i.position.set(...a); i.rotation.set(...b); o.add(i); o.updateMatrixWorld(true); const e = new THREE.Euler().setFromRotationMatrix(i.matrixWorld), v = new THREE.Vector3().setFromMatrixPosition(i.matrixWorld); st.add(m, g, k, { p: v.toArray(), r: [e.x, e.y, e.z] }); };
    q(M.enamel, box(4.1, .62, 1.75, .22, 4), c, [0, .62, 0]); q(M.enamel, box(2.2, .62, 1.52, .26, 4), '#1a262d', [-.2, 1.12, 0]); q(M.enamel, box(1.75, .1, 1.42, .05), c, [-.2, 1.42, 0]); for (const i of [-1.25, 1.25]) for (const k of [-.8, .8]) { q(M.matte, cyl(.34, .34, .22, 18), '#1b1b1c', [i, .34, k], [PI / 2, 0, 0]); q(M.steel, cyl(.2, .2, .24, 12), '#fff', [i, .34, k], [PI / 2, 0, 0]); } for (const k of [-.6, .6]) { q(M.bulb, box(.05, .14, .34, .02), '#fff', [2.04, .68, k]); q(M.plain, box(.05, .14, .34, .02), '#c4231b', [-2.04, .68, k]); } };
  car(-4, 14.1, 0, '#b63a2b'); car(5, 18.4, PI, '#e6e2d8'); car(13.8, -3, PI / 2, '#2c6a86'); car(17.8, 6, -PI / 2, '#d9a02a'); car(-14, 18.4, PI, '#3b4b45'); car(17.6, -13, -PI / 2, '#8d9498');
  const bs = [[-17, -4, 9, 14, 13], [-19, 13 + 13, 12, 9, 12], [0, -23, 14, 10, 9], [-14, -25, 12, 13, 10], [14, -26, 9, 8, 12], [27, -24, 12, 12, 11], [31, 12, 0, 0, 0], [39, 4, 10, 11, 14], [30, 27, 10, 10, 10], [-31, 2, 12, 16, 14], [42, -25, 13, 15, 12]];
  bs.forEach(([x, z, a, h, d], i) => { if (!a) return; const c = ['#d9c3a8', '#c89d86', '#cfcabd', '#a9b4b5', '#d8b48c'][i % 5]; st.add(M.city, new THREE.BoxGeometry(a, h, d), c, { p: [x, STREET + h / 2, z] }); st.add(M.matte, box(a + .4, .4, d + .4, .05), '#ddd6ca', { p: [x, STREET + h + .1, z] }); st.add(M.steel, box(1.6, 1, 1.2, .05), '#fff', { p: [x + a * .2, STREET + h + .7, z - d * .2] }); });
}
st.flush();
// 2. tezgâh: satın alınınca görünür
const counter2 = new THREE.Group(); scene.add(counter2); { const b = new Batch(counter2), x = -3, z = -3.75; b.add(M.wood, box(2.7, .92, .85, .03), '#fff', { p: [x, .46, z] }); for (let i = 0; i < 5; i++) b.add(M.wood, box(.05, .8, .05, .01), '#c48a5b', { p: [x - 1.2 + i * .6, .46, z + .43] }); b.add(M.stone, box(2.9, .09, 1.08, .035, 3), '#fff', { p: [x, .965, z] }); b.add(M.dark, box(.42, .05, .35, .02), '#fff', { p: [-4.1, 1.03, z] }); b.add(M.dark, box(.5, .36, .05, .03), '#fff', { p: [-4.1, 1.3, z], r: [-.25, 0, 0] }); b.add(M.plain, box(.44, .3, .02, .015), '#ffc65a', { p: [-4.1, 1.305, z + .03], r: [-.25, 0, 0] });
  for (const i of [-4.3, -1.7]) b.add(M.dark, box(.05, 1.7, .05, .01), '#fff', { p: [i, 1.8, z - .4] }); for (let i = 0; i < 7; i++) b.add(M.matte, box(.4, .05, .8, .02), i % 2 ? '#f4ead9' : w.green, { p: [-4.2 + i * .4, 2.7, z - .25], r: [.3, 0, 0] }); b.flush(); }

// ---- Et yığını ve ürün havuzları ----
const sg = steakGeo(), burgerM = std({ roughness: .55 }), fatM = std({ color: 0xf6e5d3, roughness: .45 }), meatM = std({ map: T.steakTop(), roughness: .32 }), pattyM = std({ roughness: .6 }), cashM = std({ roughness: .8 });
const pool = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
const steakGeoAll = [sg.fat, sg.meat];
const D = new THREE.Object3D(), pileA = pool(sg.fat, fatM, 300), pileB = pool(sg.meat, meatM, 300);
for (let i = 0; i < 300; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = -7.15 + cos(a) * r * 1.85, z = -1.35 + sin(a) * r * 3.9, y = max(.02, (1 - r ** 1.7) * 1.35 * (i % 10) / 9 + .03); D.position.set(x, y, z); D.rotation.set((rnd() - .5) * .85 * (1.1 - r * .4), rnd() * 6.3, (rnd() - .5) * .85); D.scale.setScalar(1.15 + rnd() * .25); D.updateMatrix(); pileA.setMatrixAt(i, D.matrix); pileB.setMatrixAt(i, D.matrix); } pileA.count = pileB.count = 300; D.rotation.set(0, 0, 0);
const pools = { burger: [pool(burgerGeo(), burgerM, 220)], steak: steakGeoAll.map((g, i) => pool(g, i ? meatM : fatM, 90)), patty: [pool(pattyGeo(), pattyM, 60)], cash: [pool(cashGeo(), cashM, 120)] };
pools.patty[0].setColorAt(0, new THREE.Color());
function put(kind, x, y, z, ry = 0, k = 1, rx = 0, col) { for (const m of pools[kind]) { if (m.count >= m.instanceMatrix.count) return; D.position.set(x, y, z); D.rotation.set(rx, ry, 0); D.scale.setScalar(k); D.updateMatrix(); m.setMatrixAt(m.count, D.matrix); if (col) m.setColorAt(m.count, col); m.count++; } }

// ---- İnsanlar ----
const sk = ['#f0c09a', '#c98d63', '#e0aa80', '#8a5a3c', '#f3cba8'], looks = [
  { skin: sk[0], shirt: '#3e6d91', pants: '#2e3442', hair: '#3a241a', style: 'short', short: 1 }, { skin: sk[2], shirt: '#b8584a', pants: '#39424f', hair: '#231a18', style: 'long' },
  { skin: sk[1], shirt: '#e7e0d2', jacket: '#3c5145', sleeve: '#3c5145', pants: '#6b5a48', hair: '#1f1816', style: 'short', beard: 1 }, { skin: sk[4], shirt: '#d9a441', pants: '#38506b', hair: '#8a4a22', style: 'bun', short: 1 },
  { skin: sk[3], shirt: '#5b7f6a', pants: '#272b33', hair: '#15110f', style: 'cap', capColor: '#a83a2c', short: 1 }, { skin: sk[0], shirt: '#8d9aa3', pants: '#4a4038', hair: '#bdb6ac', style: 'bald', collar: '#fff' },
  { skin: sk[2], shirt: '#7c5a86', pants: '#2f3a4a', hair: '#5b321d', style: 'long' }, { skin: sk[1], shirt: '#f0ebe0', jacket: '#29323f', sleeve: '#29323f', pants: '#29323f', hair: '#2a1c15', style: 'short' }].map(humanGeo);
const mk = (g, s) => { const h = new Human(g, M.human, s); scene.add(h.mesh); return h; };
const hero = mk(humanGeo({ skin: sk[0], shirt: '#f7f3ea', pants: '#2c3036', hair: '#3b2417', style: 'chef', apron: '#c4412a', collar: '#c4412a', trim: '#ffc65a', beard: 1 }), 1.2);
const helpGeo = humanGeo({ skin: sk[2], shirt: '#e9e3d6', pants: '#3a4048', hair: '#231812', style: 'cap', capColor: '#23564a', apron: '#23564a', short: 1 }), helpers = [];
const people = new Map(), leaving = [];
const slot2 = i => ({ x: -2.1 - i % 3 * 1.05, z: i < 3 ? -4.95 : -6 }), slot = i => i < 5 ? { x: 3.6 - i * 1.15, z: -4.95 } : i < 10 ? { x: -.95 + (i - 5) * 1.15, z: -6 } : { x: 4.2 - (i - 10) * 1.15, z: -6.95 };
const cashier = mk(humanGeo({ skin: sk[4], shirt: '#ffffff', pants: '#2c3036', hair: '#5b321d', style: 'bun', apron: '#23564a', short: 1 }), 1.08); cashier.pos.set(-.6, 0, -3.02); cashier.mesh.rotation.y = PI;
const crowd = [[9.6, 3.4], [10.2, 1.9], [9.7, .4], [10.5, -.7], [8.7, 4.6], [-3, 10.2], [3, 9.8], [1.9, 10.1]].map(([x, z], i) => { const h = mk(looks[(i * 3 + 1) % 8]); h.pos.set(x, STREET + .03, z); h.mesh.rotation.y = i < 5 ? Math.atan2(X1 + 1.6 - x, 1.2 - z) : i * 1.7; return h; });

// ---- Geliştirme alanları ----
const icons = [
  g => { g.beginPath(); g.roundRect(-34, -18, 68, 60, 12); g.fill(); g.lineWidth = 9; g.beginPath(); g.arc(0, -20, 20, PI, 0); g.stroke(); },
  g => { g.beginPath(); g.moveTo(0, -48); g.bezierCurveTo(12, -18, 44, -4, 34, 24); g.bezierCurveTo(26, 48, -26, 48, -34, 24); g.bezierCurveTo(-40, 4, -14, -4, 0, -48); g.fill(); },
  g => { g.beginPath(); g.arc(0, -20, 21, 0, 7); g.fill(); g.beginPath(); g.roundRect(-36, 8, 72, 36, 18); g.fill(); },
  g => { g.beginPath(); g.roundRect(-40, 24, 80, 16, 5); g.fill(); g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, -40); g.moveTo(-22, -18); g.lineTo(0, -40); g.lineTo(22, -18); g.stroke(); }];
icons.push(g => { g.beginPath(); g.roundRect(-46, -18, 92, 18, 6); g.fill(); g.fillRect(-38, 4, 12, 38); g.fillRect(26, 4, 12, 38); g.beginPath(); g.moveTo(-34, -22); g.quadraticCurveTo(0, -62, 34, -22); g.fill(); }, g => { g.beginPath(); g.roundRect(-40, -6, 80, 48, 8); g.fill(); g.fillRect(-30, -40, 60, 26); });
const pads = PADS.map((o, i) => { const c = T.canvas(512, 420, () => {}), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.95 * o.k, 1.6 * o.k), new THREE.MeshStandardMaterial({ map: t, roughness: .6, transparent: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .22, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -PI / 2; m.position.set(o.x, .012, o.z); m.receiveShadow = true; scene.add(m); return { c, t, m, key: '' }; });
function drawPads() {
  pads.forEach((q, i) => { const cost = sim.price(i), lock = cost && !sim.open(i), paid = sim.s.paid[i], ok = cost && !lock && sim.s.cash + paid >= cost, n = sim.s.up[i], key = [cost, paid, ok, n, lock].join(); q.m.visible = i < 4 || cost > 0; if (key === q.key) return; q.key = key; const g = q.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 512, 420);
    g.beginPath(); g.roundRect(8, 8, 496, 404, 46); g.fillStyle = !cost ? '#23564a' : '#262421'; g.fill(); g.save(); g.clip(); if (cost) { g.fillStyle = '#2f8f58'; g.fillRect(0, 420 * (1 - paid / cost), 512, 420); } g.restore(); g.lineWidth = 12; g.strokeStyle = ok ? '#7fe3a1' : lock ? '#8a8279' : '#fff3dd'; g.stroke(); g.globalAlpha = lock ? .6 : 1;
    g.fillStyle = g.strokeStyle = '#fff3dd'; g.save(); g.translate(256, 104); g.scale(1.25, 1.25); icons[i](g); g.restore(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3dd'; g.font = '800 62px system-ui,sans-serif'; g.fillText(PADS[i].name, 256, 222); g.font = '900 88px system-ui,sans-serif'; g.globalAlpha = 1; if (lock) g.font = '900 72px system-ui,sans-serif'; g.fillStyle = ok ? '#8dffb4' : lock ? '#e8ddcd' : '#ffc65a'; g.fillText(lock ? 'Bölüm ' + sim.needLevel(i) : cost ? (cost - paid) + ' TL' : 'TAMAM', 256, 312);
    for (let k = 0; k < PADS[i].cost.length; k++) { g.beginPath(); g.arc(256 + (k - (PADS[i].cost.length - 1) / 2) * 38, 380, 11, 0, 7); g.fillStyle = k < n ? '#ffc65a' : '#ffffff33'; g.fill(); } q.t.needsUpdate = true; });
}
// hedef halkası ve ok
const ring = new THREE.Mesh(new THREE.RingGeometry(.52, .62, 48), new THREE.MeshBasicMaterial({ color: 0xffc65a, transparent: true, opacity: .9, depthWrite: false })); ring.rotation.x = -PI / 2; scene.add(ring);
const arrow = new THREE.Mesh(merge([part(new THREE.ConeGeometry(.27, .4, 28), '#ff9d14', { r: [PI, 0, 0] }), part(cyl(.1, .1, .32, 20), '#ff9d14', { p: [0, .34, 0] })]), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xff7a00, emissiveIntensity: .35, roughness: .4 })); scene.add(arrow);
const compass = new THREE.Mesh((() => { const s = new THREE.Shape(); s.moveTo(0, .3); s.lineTo(.24, -.12); s.lineTo(0, 0); s.lineTo(-.24, -.12); const g = new THREE.ShapeGeometry(s); g.rotateX(PI / 2); return g; })(), new THREE.MeshBasicMaterial({ color: 0xffc65a, side: THREE.DoubleSide, transparent: true, depthWrite: false })); scene.add(compass);

// ---- Efektler ----
const sprite = (map, add) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); scene.add(s); return s; };
const smokeT = T.smoke(), flameT = T.flame(), smokes = Array.from({ length: 12 }, (_, i) => ({ s: sprite(smokeT), t: i / 12 })), flames = Array.from({ length: 9 }, (_, i) => ({ s: sprite(flameT, true), i }));
const heat = sprite(T.glow('rgba(255,150,60,.5)', 'rgba(255,90,20,.16)'), true); heat.position.set(G[0], 1.1, G[1]); heat.scale.set(3.6, 2.2, 1);
const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .07, .025), new THREE.MeshStandardMaterial({ roughness: .5, emissive: 0xffffff, emissiveIntensity: .08 }), 160), bitList = []; bits.frustumCulled = false; bits.setColorAt(0, new THREE.Color()); scene.add(bits);
const colors = ['#ffc65a', '#ff7a2e', '#7fe3a1', '#fff3dd', '#d94a32'].map(c => new THREE.Color(c)), coal = new THREE.Color('#ff8a2a');
function burst(x, y, z, n, c, sp = 3) { for (let i = 0; i < n; i++) { if (bitList.length >= 160) bitList.shift(); const a = Math.random() * 6.3, r = Math.random() * sp; bitList.push({ x, y, z, vx: cos(a) * r, vz: sin(a) * r, vy: 2 + Math.random() * sp * 1.3, t: .7 + Math.random() * .6, c: c || colors[i % 5], s: Math.random() * 9 }); } }
const flights = [];
function fly(kind, a, b, k = 1) { if (flights.length < 60) flights.push({ kind, a, b, t: 0, k, r: Math.random() * 6 }); }

// ---- Arayüz ----
const labels = $('labels'), pv = new THREE.Vector3(), icon = '<svg viewBox="0 0 30 28"><path d="M3 12C3 5 9 2 15 2s12 3 12 10z" fill="#d88a35"/><path d="M2 13h26l-2 4H4z" fill="#69a834"/><rect x="3" y="16" width="24" height="5" rx="2.5" fill="#5b2a18"/><path d="M4 21h22c0 4-3 5-5 5H9c-2 0-5-1-5-5z" fill="#c9782b"/><g fill="#fff0c4"><circle cx="10" cy="7" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="20" cy="7.500" r="1"/></g></svg>';
const tag = cls => { const e = document.createElement('div'); e.className = 'tag ' + cls; e.hidden = true; labels.append(e); return e; };
const txt = (e, t) => { if (e._t !== t) { e._t = t; e.innerHTML = t; } };
let W = 1, H = 1;
function place(e, x, y, z, show = true) { if (show) { pv.set(x, y, z).project(camera); show = pv.z < 1 && abs(pv.x) < 1.15 && abs(pv.y) < 1.1; } if (e.hidden === show) e.hidden = !show; if (show) e.style.transform = `translate(${((pv.x + 1) * W / 2).toFixed(1)}px,${((1 - pv.y) * H / 2).toFixed(1)}px) translate(-50%,-50%)`; }
const orders = [0, 1, 2].map(() => tag('order')), tStock = tag('chip'), tTill = tag('chip'), tGrill = tag('chip'), tLift = tag('chip'), tHand = tag('chip'), tStock2 = tag('chip'), tTill2 = tag('chip'), order2 = tag('order first'), pops = Array.from({ length: 12 }, () => ({ e: tag('pop'), t: 0 }));
function pop(x, y, z, t, c = '#ffc65a') { const p = pops.reduce((a, b) => a.t < b.t ? a : b); Object.assign(p, { x, y, z, t: 1.15 }); p.e.style.color = c; txt(p.e, t); }
let bannerT = 0, tipT = 0; function banner(a, b) { $('banner').innerHTML = `<b>${a}</b>${b}`; $('banner').hidden = false; $('banner').classList.remove('on'); void $('banner').offsetWidth; $('banner').classList.add('on'); bannerT = 2.6; }
function tip(t, d = 1.8) { txt($('tip'), t); tipT = d; }

const hand = a => ({ x: a.x + sin(a.dir) * .55, y: 1.3, z: a.z + cos(a.dir) * .55 }), viewOf = a => a === sim.player ? hero : helpers[sim.helpers.indexOf(a)];
const desk = () => ({ x: 1.1 + Math.random() * 2.6, y: 1.1, z: -3.7 });
function onEvent(type, e) {
  if (!ready) return; const me = e.who === 'player';
  if (type === 'meat') { fly('steak', { x: -6 + Math.random() * .6, y: .9, z: e.a.z }, () => hand(e.a)); if (me) play('pick'); }
  if (type === 'toGrill') { fly('steak', hand(e.a), { x: G[0] + (Math.random() - .5) * 1.4, y: 1, z: G[1] }); play('sizzle'); if (Math.random() < .4) burst(G[0], 1.1, G[1], 2, coal, 1.4); }
  if (type === 'fromGrill') { fly('burger', { x: G[0] + 1.4, y: 1.2, z: G[1] }, () => hand(e.a)); if (me) play('pick'); }
  if (type === 'toDesk') { fly('burger', hand(e.a), e.two ? { x: -2.6 + Math.random() * .8, y: 1.1, z: -3.7 } : desk()); if (me) play('put'); }
  if (type === 'cooked') { fly('burger', { x: G[0] + .3, y: 1.05, z: G[1] }, { x: G[0] + 1.42, y: 1.1, z: G[1] }); if (Math.random() < .3) burst(G[0], 1.1, G[1], 2, coal, 1.4); }
  if (type === 'cash') { const f = e.two ? { x: -3.7, y: 1.2, z: -3.7 } : e.lift ? { x: X1 + .8, y: .3, z: 1.2 } : { x: .35, y: 1.2, z: -3.7 }; for (let i = 0; i < min(10, 1 + e.n / 20); i++) setTimeout(() => fly('cash', f, () => ({ x: e.a.x, y: 1.6, z: e.a.z })), i * 45); pop(e.a.x, 3, e.a.z, '+' + e.n + ' TL', '#8dffb4'); play('cash'); if (e.lift) tip('Teslimat tamam! Birazdan yeni sipariş gelir.', 2.5); }
  if (type === 'pay') { fly('cash', { x: sim.player.x, y: 1.4, z: sim.player.z }, { x: PADS[e.i].x, y: .05, z: PADS[e.i].z }, .8); }
  if (type === 'buy') { const o = PADS[e.i]; burst(o.x, .3, o.z, 40); pop(o.x, 2.4, o.z, o.name + (sim.s.up[e.i] === 1 ? ' açıldı!' : ' geliştirildi!')); play('buy'); hero.cheer = .9; save(); }
  if (type === 'toLift') { fly('burger', hand(e.a), { x: X1 + 1.3, y: .1, z: 1.2 }); if (me) play('put'); }
  if (type === 'cashier') { pop(-.6, 2.7, -3, '+' + e.n + ' TL', '#8dffb4'); cashier.cheer = .4; play('cash'); }
  if (type === 'liftGo') { tip('Asansör sokağa iniyor. Para birazdan yukarıda!', 3); play('buy'); }
  if (type === 'liftBack') { tip('Asansör döndü, parayı al!', 2.5); play('sale'); }
  if (type === 'sale') { const h = people.get(e.q.id); pop(e.q.big ? -2.4 : 2.6, 2.7, -4.6, (e.q.vip ? 'VIP +' : '+') + e.n + ' TL', '#8dffb4'); play('sale'); if (h) { h.got = e.q.n; h.h.cheer = .7; leaving.push(h); people.delete(e.q.id); } }
  if (type === 'angry') { const h = people.get(e.q.id); if (h) { leaving.push(h); people.delete(e.q.id); } tip('Müşteri beklemekten sıkıldı. Kasada stok bulundur!', 2.4); }
  if (type === 'level') { setTimeout(setMood, 500); const l = sim.s.level; banner('Bölüm ' + l, `Ödül +${e.bonus} TL` + (e.news.length ? '<br>Yeni: ' + e.news.join(', ') : '') + (l === EASY_LEVELS + 1 ? '<br>Artık müşterilerin sabrı sınırlı!' : '')); hero.cheer = 1.6; burst(sim.player.x, 2.6, sim.player.z, 60, null, 4.5); play('buy'); save(); }
}

// ---- Kontroller: sürükle = yürü, dokun = oraya git ----
const YAW = .42, keys = {}, ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); let ptr = null, paused = false;
const world = (x, y) => ({ x: x * cos(YAW) + y * sin(YAW), z: -x * sin(YAW) + y * cos(YAW) });
$('c').addEventListener('pointerdown', e => { unlock(); if (ptr) return; ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false }; try { $('c').setPointerCapture(e.pointerId); } catch {} });
$('c').addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; let dx = e.clientX - ptr.x, dy = e.clientY - ptr.y, d = Math.hypot(dx, dy); if (!ptr.drag && d < 9) return; ptr.drag = true; const R = 48; if (d > R) { ptr.x += dx * (1 - R / d); ptr.y += dy * (1 - R / d); dx *= R / d; dy *= R / d; } sim.stick = world(dx / R, dy / R); $('stick').hidden = false; $('stick').style.transform = `translate(${ptr.x}px,${ptr.y}px)`; $('stick').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; });
const lift0 = e => { if (!ptr || e.pointerId !== ptr.id) return; const q = ptr; stop(); if (!q.drag && e.type === 'pointerup' && !paused) { ray.setFromCamera(new THREE.Vector2(q.x / W * 2 - 1, 1 - q.y / H * 2), camera); const p = ray.ray.intersectPlane(plane, new THREE.Vector3()); if (p) sim.target = aim(p.x, p.z); } };
function stop() { ptr = null; sim.stick = { x: 0, z: 0 }; $('stick').hidden = true; }
$('c').addEventListener('pointerup', lift0); $('c').addEventListener('pointercancel', lift0); $('c').addEventListener('contextmenu', e => e.preventDefault());
function aim(x, z) { if (x < -4.9) return { ...STATIONS.meat }; if (z < -2.9) return { ...(sim.desk2Open() && x < -1.4 ? STATIONS.desk2 : STATIONS.desk) }; if (x > 5.4) return { ...STATIONS.lift }; if (x > -1.7 && x < 1.7 && z > -.8 && z < 1.4) return { ...STATIONS.grill }; const p = PADS.find((p, i) => (i < 4 || sim.price(i)) && abs(p.x - x) < p.k && abs(p.z - z) < .9 * p.k); return p ? { x: p.x, z: p.z } : { x: cl(x, -4.6, 5.3), z: cl(z, -2.5, 5.3) }; }
addEventListener('keydown', e => { if (e.key === 'Escape') return menu(!paused); keys[e.code] = true; unlock(); }); addEventListener('keyup', e => { keys[e.code] = false; });
function keyStick() { const x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), y = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0); if (!ptr?.drag) sim.stick = world(x, y); }
let asking = false;
function menu(on) { paused = on; asking = false; stop(); for (const k in keys) keys[k] = false; save(); $('overlay').hidden = !on; if (on) { suspend(); $('title').textContent = 'Köz Ustası'; $('info').innerHTML = 'Parmağını sürükleyerek yürü ya da gitmek istediğin yere dokun. Eti ızgaraya, hamburgeri kasaya götür. Yerdeki kareler üstünde durdukça geliştirme satın alır.'; $('gfx').hidden = false; $('resume').textContent = 'Devam et'; $('restart').textContent = 'Sıfırla'; } else unlock(); }
window.menu = menu;
$('pause').onclick = () => menu(true); $('resume').onclick = () => asking ? menu(true) : menu(false);
$('restart').onclick = () => { if (!asking) { asking = true; $('title').textContent = 'İlerleme silinsin mi?'; $('info').textContent = 'Bölümün, paran ve geliştirmelerin silinir. Bu işlem geri alınamaz.'; $('gfx').hidden = true; $('restart').textContent = 'Sil'; $('resume').textContent = 'Vazgeç'; return; } wiped = true; try { localStorage.removeItem(KEY); } catch {} location.reload(); };
let wiped = false;
const mute = () => { $('won').style.display = audio.muted ? 'none' : ''; $('woff').style.display = audio.muted ? '' : 'none'; $('sound').setAttribute('aria-pressed', !audio.muted); }; mute();
$('sound').onclick = () => { audio.muted = !audio.muted; unlock(); mute(); play('pick'); save(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && !paused) menu(true); }); addEventListener('pagehide', () => { if (!wiped) save(); });

// ---- Çözünürlük: 4K uzun kenarı 3840 piksele çıkarır; Otomatik kare hızına göre ayarlar ----
let ratio = min(devicePixelRatio || 1, 2);
function resize() {
  W = innerWidth; H = innerHeight; const r = quality === '4k' ? 3840 / max(W, H) : quality === 'fast' ? min(devicePixelRatio || 1, 1.1) : ratio;
  renderer.setPixelRatio(r); renderer.setSize(W, H, false); const sm = quality === '4k' ? 4096 : quality === 'fast' ? 1024 : 2048; if (sun.shadow.mapSize.x !== sm) { sun.shadow.mapSize.set(sm, sm); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
const qs = [...$('q').children], showQ = () => qs.forEach(b => b.setAttribute('aria-pressed', b.dataset.q === quality)); qs.forEach(b => b.onclick = () => { quality = b.dataset.q; ratio = min(devicePixelRatio || 1, 2); showQ(); resize(); save(); renderer.render(scene, camera); }); showQ(); addEventListener('resize', resize); resize();
let ft = 0, fn = 0; function adapt(ms) { if (quality !== 'auto' || document.hidden) return; ft += ms; if (++fn < 60) return; const a = ft / fn; ft = fn = 0; if (a > 23 && ratio > .85) { ratio = max(.85, ratio * .85); resize(); } }

// ---- Kare ----
const focus = new THREE.Vector3(); let hintAt = null, saveT = 0, shown = 0;
function stack(kind, h, a, n, gap, t) { const f = h.mesh.rotation.y, s = a.speed ? .012 : .004; for (let i = 0; i < n; i++) { const w = sin(t * 7 + i * .35) * s * i, q = .5 - (a.speed ? .0025 * i * i * .12 : 0); put(kind, a.x + sin(f) * q + cos(f) * w, 1.2 + i * gap, a.z + cos(f) * q - sin(f) * w, f + (i % 3 - 1) * .1, kind === 'steak' ? .85 : 1); } }
const col = new THREE.Color(), raw = new THREE.Color('#d0584e'), done = new THREE.Color('#4a2212');
function view(dt, t) {
  const s = sim.s, p = sim.player; for (const k in pools) for (const m of pools[k]) m.count = 0;
  hero.pos.set(p.x, 0, p.z); hero.turn(p.speed ? p.dir : hero.mesh.rotation.y, dt); hero.animate(dt, p.speed, p.r || p.b); stack(p.r ? 'steak' : 'burger', hero, p, p.r || p.b, p.r ? .1 : .29 * .9, t);
  while (helpers.length < sim.helpers.length) helpers.push(mk(helpGeo, 1.1)); sim.helpers.forEach((a, i) => { const h = helpers[i]; h.pos.set(a.x, 0, a.z); h.turn(a.speed ? a.dir : h.mesh.rotation.y, dt); h.animate(dt, a.speed, a.r || a.b); stack(a.r ? 'steak' : 'burger', h, a, a.r || a.b, a.r ? .1 : .27, t); });
  counter2.visible = sim.desk2Open(); cashier.mesh.visible = s.up[5] > 0; if (cashier.mesh.visible) cashier.animate(dt, 0);
  [...sim.queue, ...(counter2.visible ? sim.queue2 : [])].forEach((q, j) => { let v = people.get(q.id); const two = j >= sim.queue.length, i = two ? j - sim.queue.length : j, g = two ? slot2(i) : slot(i); if (!v) { v = { h: mk(looks[q.style], 1.03 + q.style % 3 * .035) }; if (shown) v.h.pos.set(7, 0, -7.1); else v.h.pos.set(g.x, 0, g.z); people.set(q.id, v); } step(v.h, g.x, g.z, dt, i < 5 ? 0 : i < 10 ? .15 : -.1); });
  for (let i = leaving.length - 1; i >= 0; i--) { const v = leaving[i], h = v.h; v.t = (v.t || 0) + dt; const out = v.t > .45; if (out) step(h, h.pos.z < -7.3 || v.o ? (v.o = 1, -5.6) : h.pos.x, v.o ? -7.55 : -7.55, dt, 0, 3.2, v.got); else h.animate(dt, 0, v.got); if (v.got) for (let k = 0; k < min(3, v.got); k++) put('burger', h.pos.x + sin(h.mesh.rotation.y) * .5, 1.12 + k * .26, h.pos.z + cos(h.mesh.rotation.y) * .5, 0); if (h.pos.x < -5.4) { scene.remove(h.mesh); h.mesh.skeleton.dispose(); leaving.splice(i, 1); } }
  crowd.forEach(h => h.animate(dt, 0)); shown = 1;
  // ızgara, tezgâh, para
  for (let i = 0; i < min(15, s.raw); i++) { const k = i ? .1 + (i * 7 % 10) / 12 : min(1, sim.cook / sim.cookTime()); put('patty', G[0] - .68 + i % 5 * .34, .965, G[1] - .32 + floor(i / 5) * .32, .4, .84, 0, col.lerpColors(raw, done, k)); }
  for (let i = 0; i < min(27, s.ready); i++) put('burger', G[0] + 1.42 - .24 + i % 2 * .48, .91 + floor(i / 6) * .24, G[1] - .36 + floor(i % 6 / 2) * .36, i, .82);
  for (let i = 0; i < min(36, s.stock); i++) put('burger', 1.05 + i % 6 * .52, 1.01 + floor(i / 12) * .28, -3.93 + floor(i % 12 / 6) * .4, i, .9);
  for (let i = 0; i < min(24, Math.ceil(s.till / 14)); i++) put('cash', .2 + i % 2 * .4, 1.01 + floor(i / 4) * .078, -3.88 + floor(i % 4 / 2) * .23);
  for (let i = 0; i < min(18, s.stock2); i++) put('burger', -3.45 + i % 3 * .5 + .3, 1.01 + floor(i / 6) * .28, -3.93 + floor(i % 6 / 3) * .4, i, .9); for (let i = 0; i < min(12, Math.ceil(s.till2 / 14)); i++) put('cash', -3.68, 1.01 + floor(i / 2) * .078, -3.88 + i % 2 * .23);
  // asansör: aşağı in, satışı bitir, parayla dön
  const L = sim.lift, u = L.t ? 1 - L.t / L.total : 0, k = u < .42 ? u / .42 : u < .58 ? 1 : (1 - u) / .42, e = k * k * (3 - 2 * k); lift.position.y = STREET * e * .965; ropes.forEach(r => { const len = 2.75 - lift.position.y; r.scale.y = len; r.position.y = 2.75 - len / 2; });
  if (u < .5) for (let i = 0; i < min(24, L.crate); i++) put('burger', lift.position.x - .5 + i % 3 * .5, lift.position.y + .01 + floor(i / 9) * .3, 1.2 - .5 + floor(i % 9 / 3) * .5, i); else for (let i = 0; i < 10; i++) put('cash', lift.position.x - .4 + i % 2 * .45, lift.position.y + floor(i / 4) * .08, 1.0 + floor(i % 4 / 2) * .28);
  if (L.paid) for (let i = 0; i < 12; i++) put('cash', lift.position.x - .4 + i % 2 * .45, floor(i / 4) * .08, 1.0 + floor(i % 4 / 2) * .28);
  if (u > .4 && u < .6) crowd.slice(0, 5).forEach(h => h.cheer = .5);
  for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t += dt / .34; const b = typeof f.b === 'function' ? f.b() : f.b, q = min(1, f.t); put(f.kind, lerp(f.a.x, b.x, q), lerp(f.a.y, b.y, q) + sin(q * PI) * .9, lerp(f.a.z, b.z, q), f.r + q * 5, f.k, q * 4); if (f.t >= 1) flights.splice(i, 1); }
  for (const kd in pools) for (const m of pools[kd]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  // ateş ve duman
  const hot = s.raw ? 1 : .35, fl = .85 + .15 * sin(t * 11) * sin(t * 7.3); emberMat.emissiveIntensity = (1 + hot * 1.1) * fl; fireLight.intensity = (6 + 16 * hot) * fl * (.55 + nightK * .6); heat.material.opacity = hot * fl * (.45 + nightK * .5);
  for (const f of flames) { const q = f.s, h = hot * (.32 + .3 * abs(sin(t * (4 + f.i % 3) + f.i * 2))); q.position.set(G[0] - .75 + f.i * .19, .9 + h * .42, G[1] + sin(f.i * 5) * .33); q.scale.set(.24, h, 1); q.material.opacity = .75 * hot; }
  for (const m of smokes) { m.t = (m.t + dt * .33) % 1; const q = m.t; m.s.position.set(G[0] + sin(m.t * 5 + smokes.indexOf(m)) * .28, 1.1 + q * 2.6, G[1] - q * .55); m.s.scale.setScalar(.45 + q * 1.5); m.s.material.opacity = sin(q * PI) * .55 * (s.raw ? 1 : .12); m.s.material.rotation = q * 2 + smokes.indexOf(m); }
  bits.count = bitList.length; for (let i = bitList.length - 1; i >= 0; i--) { const b = bitList[i]; b.t -= dt; b.vy -= 9 * dt; b.x += b.vx * dt; b.y = max(.03, b.y + b.vy * dt); b.z += b.vz * dt; D.position.set(b.x, b.y, b.z); D.rotation.set(b.s + t * 6, b.s * 2, t * 4); D.scale.setScalar(max(0, min(1, b.t * 3))); D.updateMatrix(); bits.setMatrixAt(i, D.matrix); bits.setColorAt(i, b.c); if (b.t <= 0) bitList.splice(i, 1); } bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true;
  // yön gösterme
  const hint = sim.hint(), g = typeof hint === 'number' ? PADS[hint] : STATIONS[hint], tall = { meat: 1.9, grill: 1.25, desk: 1.6, desk2: 1.6, lift: 2 }[hint] || 1.6; hintAt = hint; const near = Math.hypot(g.x - p.x, g.z - p.z), far = near > .9 && !(typeof hint === 'string' && sim.at(p, hint));
  ring.visible = arrow.visible = far; ring.position.set(g.x, .025, g.z); ring.scale.setScalar(1 + .1 * sin(t * 5)); arrow.position.set(g.x, tall + .16 * sin(t * 5), g.z); arrow.rotation.y = t * 1.6;
  compass.visible = near > 2.2; const ang = Math.atan2(g.x - p.x, g.z - p.z); compass.position.set(p.x + sin(ang) * .95, .04, p.z + cos(ang) * .95); compass.rotation.y = ang;
  // kamera
  const port = W < H, half = Math.tan(camera.fov * PI / 360), dist = cl(max((port ? 9.3 : 17) / 2 / (half * camera.aspect), (port ? 0 : 10.5) / 2 / half), 13, 32), k2 = first ? 1 : min(1, dt * 4.5); first = false;
  focus.x = lerp(focus.x, cl(p.x * (port ? .92 : .5), -4.4, 4.2), k2); focus.z = lerp(focus.z, cl(p.z * (port ? .72 : .4) - (port ? 1.9 : 1.75), -3.6, 2.6), k2);
  const P = .88; camera.position.set(focus.x + sin(YAW) * cos(P) * dist, sin(P) * dist, focus.z + cos(YAW) * cos(P) * dist); camera.lookAt(focus.x, .4, focus.z); camera.updateMatrixWorld(); sun.position.copy(sun.userData.d); sun.target.position.set(-1, -1, -.5); sun.position.add(sun.target.position);
  scene.fog.near = dist + 14; scene.fog.far = dist + 52;
  hud(dt, t);
}
let first = true;
function step(h, x, z, dt, face, v = 2.6, carry) { const dx = x - h.pos.x, dz = z - h.pos.z, d = Math.hypot(dx, dz), n = min(d, v * dt); if (d > .02) { h.pos.x += dx / d * n; h.pos.z += dz / d * n; h.turn(Math.atan2(dx, dz), dt, 9); } else h.turn(face, dt, 6); h.animate(dt, d > .04 ? v : 0, carry); }
function hud(dt, t) {
  const s = sim.s, p = sim.player, goal = sim.goal(); txt($('lv'), 'Bölüm ' + s.level); txt($('gc'), s.sold + '/' + goal); $('gb').style.transform = `scaleX(${s.sold / goal})`; txt($('cash'), s.cash.toLocaleString('tr-TR') + ' TL');
  orders.forEach((e, i) => { const q = sim.queue[i], v = people.get(q.id), pm = sim.patienceMax(), r = 1 - q.wait / pm; e.classList.toggle('vip', q.vip); e.classList.toggle('first', !i); txt(e, icon + q.n + (i || pm === Infinity ? '' : `<i class="${r < .35 ? 'low' : ''}"></i>`)); if (!i && pm !== Infinity) e.lastElementChild.style.transform = `scaleX(${max(0, r)})`; place(e, v.h.pos.x, 2.75 + .03 * sin(t * 3 + i), v.h.pos.z); });
  txt(tStock, 'Tezgâh <b>' + s.stock + '</b>'); place(tStock, 3.9, .55, -3.2); txt(tTill, 'Para <b>' + s.till + ' TL</b>'); place(tTill, .4, .55, -3.2, s.till > 0);
  const two = sim.desk2Open(), b2 = two && people.get(sim.queue2[0].id); txt(tStock2, 'Paket <b>' + s.stock2 + '</b>'); place(tStock2, -2.2, .1, -3.1, two); txt(tTill2, 'Para <b>' + s.till2 + ' TL</b>'); place(tTill2, -4, .6, -3.2, two && s.till2 > 0); if (b2) txt(order2, icon + sim.queue2[0].n); place(order2, b2 ? b2.h.pos.x : 0, 2.75, b2 ? b2.h.pos.z : 0, !!b2);
  txt(tGrill, s.raw ? `Pişiyor <b>${s.raw}</b> · Hazır <b>${s.ready}</b>` : `Hazır <b>${s.ready}</b>`); place(tGrill, G[0] + .6, .25, G[1] + 1, s.raw + s.ready > 0);
  const L = sim.lift; txt(tLift, !s.up[3] ? (sim.open(3) ? 'Asansörü satın al' : `Asansör: Bölüm ${sim.needLevel(3)}`) : L.t ? `Teslimatta <b>${Math.ceil(L.t)} sn</b>` : L.paid ? `<b>${L.paid} TL</b> hazır, al!` : L.cool > 0 ? `Yeni sipariş <b>${Math.ceil(L.cool)} sn</b>` : `Sokak siparişi <b>${L.crate}/${sim.liftSize()}</b>`); place(tLift, X1 + .7, 1.25, 1.2);
  const n = p.r || p.b; txt(tHand, n >= sim.cap() ? '<b>DOLU</b>' : n + '/' + sim.cap()); place(tHand, p.x, 1.55 + (p.r ? .1 : .27) * n + .35, p.z, n > 0);
  for (const q of pops) { q.t = max(0, q.t - dt); if (q.t) q.e.style.opacity = min(1, q.t * 3); place(q.e, q.x, q.y + (1.15 - q.t) * .9, q.z, q.t > 0); }
  const combo = sim.time < sim.expiry && sim.combo > 1; $('combo').hidden = !combo; if (combo) txt($('combo'), 'Seri ×' + sim.combo); if (bannerT > 0 && (bannerT -= dt) <= 0) $('banner').hidden = true; drawPads(); tipT -= dt;
  const empty = sim.at(p, 'lift') && s.up[3] && !p.b && sim.liftOpen();
  if (tipT <= 0) txt($('tip'), empty ? 'Asansör hamburger bekliyor. Izgaradan al, buraya bırak.' : typeof hintAt === 'number' ? `${PADS[hintAt].name} için paran yetiyor. Karenin üstünde dur.` : hintAt === 'meat' ? (p.r ? 'Çantan dolana kadar bekle' : 'Et deposuna git') : hintAt === 'grill' ? (p.r ? 'Eti ızgaraya götür' : s.ready ? 'Hamburgerleri ızgaradan al' : 'Pişiyor, ızgaranın yanında bekle') : hintAt === 'lift' ? (p.b ? 'Hamburgerleri asansöre bırak' : 'Asansördeki parayı al') : p.b ? (hintAt === 'desk2' ? 'Hamburgerleri 2. tezgâha götür' : 'Hamburgerleri kasaya götür') : 'Kasadaki parayı topla');
}
let ready = false, last = 0; const step0 = 1 / 60;
function advance(dt) { keyStick(); for (let r = dt; r > 0; r -= step0) sim.update(min(r, step0)); saveT += dt; if (saveT > 2) { saveT = 0; save(); } }
function frame(now) { const ms = now - last; last = now; if (paused || document.hidden) return; const dt = min(.1, max(0, ms / 1000)); advance(dt); view(dt, sim.time); renderer.render(scene, camera); if (ms < 250) adapt(ms); }
setMood(); ready = true;
if (__TEST__) window.__game = { sim, THREE, camera, renderer, scene, setMood, run(sec, fps = 30) { for (let i = 0; i < sec * fps; i++) { advance(1 / fps); view(1 / fps, sim.time); } renderer.render(scene, camera); }, stop: () => renderer.setAnimationLoop(null) };
renderer.compileAsync(scene, camera).catch(() => {}).then(() => { view(0, 0); renderer.render(scene, camera); last = performance.now(); if (!(__TEST__ && location.hash === '#test')) renderer.setAnimationLoop(frame); $('load').style.opacity = 0; $('load').style.pointerEvents = 'none'; setTimeout(() => $('load').remove(), 600); window.__ready = true; });

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rnd } from './textures.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Parça: konum/dönüş/ölçek uygulanmış, renkli, birleştirilebilir geometri
export function part(geo, color = '#fff', { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], uv = false } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...(Array.isArray(s) ? s : [s, s, s]))));
  for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (!uv) { // dünya ölçeğinde kaplama
    const P = g.attributes.position, N = g.attributes.normal, u = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x = Math.abs(N.getX(i)), y = Math.abs(N.getY(i)), z = Math.abs(N.getZ(i));
      if (y >= x && y >= z) { u[i * 2] = P.getX(i); u[i * 2 + 1] = -P.getZ(i); } else if (x > z) { u[i * 2] = P.getZ(i); u[i * 2 + 1] = P.getY(i); } else { u[i * 2] = P.getX(i); u[i * 2 + 1] = P.getY(i); } }
    g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  }
  return g;
}
export const box = (w, h, d, r = .03, seg = 1) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
export const ball = (r, n = 16, m = 12) => new THREE.SphereGeometry(r, n, m);
export const merge = a => mergeGeometries(a);
// Aynı malzemeli sabit parçaları tek çizimde toplar
export class Batch {
  constructor(scene) { this.scene = scene; this.map = new Map(); }
  add(mat, geo, color, o) { if (!this.map.has(mat)) this.map.set(mat, []); this.map.get(mat).push(part(geo, color, o)); return this; }
  flush({ cast = true, receive = true } = {}) { for (const [m, a] of this.map) { const h = new THREE.Mesh(merge(a), m); h.castShadow = cast && !m.transparent; h.receiveShadow = receive; this.scene.add(h); } this.map.clear(); }
}

export function burgerGeo() {
  const leaf = new THREE.CylinderGeometry(.235, .2, .03, 24, 1), P = leaf.attributes.position;
  for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)); if (Math.hypot(P.getX(i), P.getZ(i)) > .1) P.setY(i, P.getY(i) + Math.sin(a * 7) * .014); }
  leaf.computeVertexNormals();
  const top = new THREE.SphereGeometry(.205, 18, 6, 0, 7, 0, Math.PI / 2), a = [
    part(cyl(.2, .185, .055, 16), '#c98238', { p: [0, .0275, 0] }), part(cyl(.212, .212, .05, 16), '#3f1c10', { p: [0, .082, 0] }),
    part(box(.35, .012, .35, .005, 1), '#ffb11f', { p: [0, .113, 0], r: [0, .5, 0] }), part(cyl(.17, .17, .022, 14), '#c52a1c', { p: [0, .129, 0] }),
    part(leaf, '#5f9d2b', { p: [0, .15, 0] }), part(top, '#c67a2c', { p: [0, .163, 0], s: [1, .62, 1] })];
  for (let i = 0; i < 11; i++) { const t = i * 2.4, r = .03 + .15 * Math.sqrt(i / 11), y = .163 + .62 * Math.sqrt(.205 ** 2 - r * r); a.push(part(ball(.012, 4, 3), '#f7e4bd', { p: [Math.cos(t) * r, y, Math.sin(t) * r], s: [1, .6, 1.5], r: [0, t, 0] })); }
  return merge(a);
}
export const pattyGeo = () => { const a = [part(cyl(.19, .18, .05, 20), '#ffffff', { p: [0, .025, 0] })]; for (let i = -2; i <= 2; i++) a.push(part(box(.33 - Math.abs(i) * .05, .008, .014, .002, 1), '#4a3a34', { p: [0, .052, i * .06] })); return merge(a); };
export function cashGeo() { return merge([part(box(.36, .075, .19, .012), '#5fa368', { p: [0, .037, 0] }), part(box(.09, .079, .194, .004, 1), '#f2ead2', { p: [0, .0375, 0] }), part(cyl(.045, .045, .004, 16), '#2f6d3c', { p: [.11, .076, 0] }), part(cyl(.045, .045, .004, 16), '#2f6d3c', { p: [-.11, .076, 0] })]); }
export function steakGeo() {
  const sh = new THREE.Shape(); sh.moveTo(-.27, -.02); sh.bezierCurveTo(-.29, .2, -.04, .23, .08, .17); sh.bezierCurveTo(.2, .12, .33, .12, .31, -.04); sh.bezierCurveTo(.29, -.19, .1, -.2, .01, -.15); sh.bezierCurveTo(-.09, -.11, -.25, -.2, -.27, -.02);
  const mk = (k, depth, bevel) => { const s2 = new THREE.Shape(sh.getPoints(5).map(q => q.clone().multiplyScalar(k))); const g = new THREE.ExtrudeGeometry(s2, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1 }); g.rotateX(-Math.PI / 2); return g; };
  const uvd = g => { const P = g.attributes.position, u = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { u[i * 2] = P.getX(i) * 1.5 + .5; u[i * 2 + 1] = P.getZ(i) * 1.9 + .5; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
  const fat = part(mk(1.03, .06, .012), '#ffffff', { p: [0, .012, 0] }), meat = part(uvd(mk(.9, .076, .008)), '#ffffff', { p: [0, .006, 0], uv: true });
  return { fat, meat };
}

// ---- İnsan modeli: tek ağ, 11 kemik ----
const B = { hip: 0, spine: 1, head: 2, aL: 3, eL: 4, aR: 5, eR: 6, lL: 7, kL: 8, lR: 9, kR: 10 };
const REST = [[0, .9, 0], [0, .95, 0], [0, 1.44, 0], [.215, 1.36, 0], [.225, 1.09, 0], [-.215, 1.36, 0], [-.225, 1.09, 0], [.095, .88, 0], [.1, .48, 0], [-.095, .88, 0], [-.1, .48, 0]], PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
function skin(g, a, b = a, mid = 0) {
  const P = g.attributes.position, n = P.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const t = a === b ? 0 : THREE.MathUtils.smoothstep(mid - P.getY(i), -.055, .055); I[i * 4] = a; I[i * 4 + 1] = b; W[i * 4] = 1 - t; W[i * 4 + 1] = t; }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return g;
}
const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), n);
export function humanGeo(o) {
  const a = [], S = o.skin, add = (g, c, opt, i, j, m) => a.push(skin(part(g, c, opt), i, j, m));
  // gövde
  add(lathe([[0, .84], [.13, .845], [.17, .9], [.158, 1.0], [.15, 1.08], [.172, 1.22], [.186, 1.32], [.165, 1.395], [.09, 1.44], [.06, 1.45]].slice(0), 22), o.shirt, { s: [1.06, 1, .7] }, B.hip, B.spine, 1e9);
  a.pop(); { const g = part(lathe([[0, .84], [.13, .845], [.17, .9], [.158, 1.0], [.15, 1.08], [.172, 1.22], [.186, 1.32], [.165, 1.395], [.09, 1.44], [.06, 1.45]], 22), o.shirt, { s: [1.06, 1, .7] }); a.push(skin(g, B.spine, B.hip, .98)); }
  add(cyl(.171, .165, .05, 22), '#2a2320', { p: [0, .925, 0], s: [1.07, 1, .71] }, B.hip);
  add(cyl(.055, .065, .12, 14), S, { p: [0, 1.46, 0] }, B.spine);
  if (o.collar) add(new THREE.TorusGeometry(.075, .018, 6, 16), o.collar, { p: [0, 1.438, .004], r: [Math.PI / 2, 0, 0] }, B.spine);
  if (o.jacket) for (const d of [-1, 1]) add(box(.1, .44, .03, .012), o.jacket, { p: [d * .085, 1.16, .118], r: [-.04, d * .3, 0] }, B.spine);
  // kollar ve bacaklar
  for (const [d, U, L, HU, HL] of [[1, B.aL, B.eL, B.lL, B.kL], [-1, B.aR, B.eR, B.lR, B.kR]]) {
    const x = d * .218;
    add(lathe([[0, 1.405], [.045, 1.4], [.062, 1.36], [.056, 1.2], [.05, 1.09], [.047, 1.0], [.04, .9], [.036, .87]], 12), o.sleeve || o.shirt, { p: [x, 0, 0] }, U, L, 1.09);
    add(ball(.045, 12, 9), S, { p: [x, .82, .006], s: [.85, 1.25, 1] }, L); add(ball(.018, 7, 6), S, { p: [x - d * .032, .83, .03], s: [1, 1.7, 1] }, L);
    if (o.short) add(lathe([[.049, 1.09], [.044, 1.0], [.037, .9], [.034, .87]], 12), S, { p: [x, 0, 0], s: [1.06, 1, 1.06] }, L);
    const lx = d * .097;
    add(lathe([[0, .92], [.085, .9], [.092, .8], [.075, .6], [.066, .48], [.066, .38], [.056, .2], [.058, .09], [0, .085]], 14), o.pants, { p: [lx, 0, 0] }, HU, HL, .48);
    add(box(.105, .075, .25, .035, 3), o.shoes || '#2b2624', { p: [lx, .055, .045] }, HL); add(box(.112, .022, .262, .01, 1), '#e9e4da', { p: [lx, .012, .045] }, HL);
  }
  // baş
  const H = 1.615, h = (g, c, opt) => add(g, c, opt, B.head);
  h(ball(.128, 18, 13), S, { p: [0, H, 0], s: [.95, 1.12, 1] }); h(ball(.082, 16, 12), S, { p: [0, H - .078, .036], s: [1.02, .72, .95] });
  h(ball(.022, 10, 8), S, { p: [0, H - .018, .128], s: [.8, 1.15, 1] });
  for (const d of [-1, 1]) {
    h(ball(.029, 10, 8), S, { p: [d * .12, H - .012, -.004], s: [.5, 1.1, .85] });
    h(ball(.0215, 10, 8), '#fbf7f1', { p: [d * .045, H + .016, .109], s: [1, .85, .6] }); h(ball(.0125, 9, 7), '#2a1a14', { p: [d * .044, H + .015, .1185], s: [1, 1.1, .55] });
    h(box(.048, .011, .016, .005, 1), o.hair, { p: [d * .046, H + .05, .115], r: [0, d * .3, -d * .12] });
  }
  h(new THREE.TorusGeometry(.027, .0055, 5, 12, Math.PI), '#9c4a40', { p: [0, H - .066, .1135], r: [0, 0, Math.PI] });
  const cap = (k, y, z, t) => new THREE.SphereGeometry(.137, 24, 12, 0, 7, 0, Math.PI * t);
  if (o.style === 'chef' || o.style === 'cap') {
    h(cap(1, 0, 0, .56), o.hair, { p: [0, H + .004, -.012], s: [.97, 1.08, 1], r: [-.35, 0, 0] });
    if (o.style === 'chef') {
      h(cyl(.139, .135, .075, 24), '#fbf8f2', { p: [0, H + .098, -.006] });
      for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283; h(ball(.064, 10, 8), '#ffffff', { p: [Math.cos(t) * .096, H + .185, Math.sin(t) * .096 - .006], s: [1, 1.15, 1] }); } h(ball(.12, 14, 10), '#ffffff', { p: [0, H + .195, -.006], s: [1, .75, 1] });
    } else { h(cap(1, 0, 0, .5), o.capColor, { p: [0, H + .045, -.004], s: [1.05, .92, 1.07] }); h(cyl(.105, .105, .013, 20), o.capColor, { p: [0, H + .05, .115], s: [.95, 1, .95], r: [.12, 0, 0] }); }
  } else if (o.style !== 'bald') {
    h(cap(1, 0, 0, .5), o.hair, { p: [0, H + .014, -.013], s: [1.02, 1.13, 1.05], r: [-.38, 0, 0] });
    if (o.style === 'long') { h(ball(.125, 16, 12), o.hair, { p: [0, H - .075, -.062], s: [1.08, 1.45, .6] }); for (const d of [-1, 1]) h(ball(.04, 10, 8), o.hair, { p: [d * .115, H - .06, .012], s: [.6, 2.6, 1] }); }
    if (o.style === 'bun') h(ball(.062, 12, 10), o.hair, { p: [0, H + .14, -.085] });
    if (o.style === 'short') for (let i = 0; i < 6; i++) h(ball(.042, 8, 6), o.hair, { p: [(i - 2.5) * .036, H + .118 - Math.abs(i - 2.5) * .008, .062], s: [1, .65, 1.1], r: [.5, 0, .3] });
  } else h(new THREE.TorusGeometry(.112, .022, 7, 18, Math.PI), o.hair, { p: [0, H - .02, -.02], r: [Math.PI / 2, 0, Math.PI], s: [1.1, 1.05, 2] });
  if (o.beard) h(ball(.092, 14, 10), o.hair, { p: [0, H - .098, .037], s: [1.04, .62, .94] });
  if (o.apron) { // önlük
    const g = part(new THREE.CylinderGeometry(.178, .215, .5, 18, 3, true, -1.15, 2.3), o.apron, { p: [0, .8, .004], s: [1.04, 1, .78] }); a.push(skin(g, B.hip));
    a.push(skin(part(new THREE.CylinderGeometry(.196, .176, .3, 14, 2, true, -.72, 1.44), o.apron, { p: [0, 1.2, .004], s: [1.03, 1, .74] }), B.spine));
    for (const d of [-1, 1]) add(box(.022, .17, .012, .004, 1), o.apron, { p: [d * .088, 1.385, .098], r: [-.5, 0, d * .12] }, B.spine);
    add(box(.13, .1, .012, .006, 1), o.trim || '#fff', { p: [0, .86, .168], r: [-.09, 0, 0] }, B.hip);
  }
  return merge(a);
}
export class Human {
  constructor(geo, mat, scale = 1.12) {
    this.bones = REST.map((r, i) => { const b = new THREE.Bone(), q = REST[PARENT[i]]; b.position.set(...(q ? r.map((v, k) => v - q[k]) : r)); return b; });
    PARENT.forEach((q, i) => q >= 0 && this.bones[q].add(this.bones[i]));
    this.mesh = new THREE.SkinnedMesh(geo, mat); this.mesh.add(this.bones[0]); this.mesh.bind(new THREE.Skeleton(this.bones)); this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.scale.setScalar(scale); this.phase = rnd() * 6; this.k = 0; this.carry = 0; this.cheer = 0;
  }
  get pos() { return this.mesh.position; }
  turn(dir, dt, rate = 13) { let d = (dir - this.mesh.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; this.mesh.rotation.y += d * Math.min(1, dt * rate); }
  animate(dt, speed, carrying = false) {
    const b = this.bones, on = speed > .05 ? 1 : 0; this.k += (on - this.k) * Math.min(1, dt * 12); this.carry += ((carrying ? 1 : 0) - this.carry) * Math.min(1, dt * 12); this.cheer = Math.max(0, this.cheer - dt);
    this.phase += dt * (on ? 3.6 + speed * 1.75 : 1.7); const f = this.phase, k = this.k, c = this.carry, s = Math.sin(f), w = Math.min(1, .45 + speed * .12) * k, idle = (1 - k) * Math.sin(f) * .025, ch = Math.min(1, this.cheer * 3);
    b[0].position.y = .9 + Math.abs(Math.cos(f)) * .045 * k - .025 * k; b[0].rotation.y = s * .1 * k;
    b[1].rotation.set(.1 * w + idle - c * .05, -s * .17 * k, idle * .4); b[2].rotation.set(-.06 * w - idle, s * .07 * k, idle);
    for (const [d, U, L, P, K] of [[1, 3, 4, 7, 8], [-1, 5, 6, 9, 10]]) {
      const q = s * d; b[P].rotation.x = -q * .72 * w; b[K].rotation.x = Math.max(0, Math.cos(f) * -d) * 1.05 * w + .08 * k;
      b[U].rotation.set((q * .62 * w) * (1 - c) - c * .62 - ch * 2.5, 0, d * (.09 + idle) + ch * d * .25); b[L].rotation.x = -(.22 + .55 * w) * (1 - c) - c * 1.02 - ch * .3;
    }
  }
}

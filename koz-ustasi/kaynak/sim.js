// Oyun kuralları. Grafikten bağımsızdır; node ile sınanabilir. Birim: metre.
export const EASY_LEVELS = 5;
export const BOUNDS = { x0: -4.6, x1: 5.3, z0: -2.5, z1: 5.3 };
export const GRILL_BOX = { x0: -1.95, x1: 1.55, z0: -0.35, z1: 1.35 };
export const STATIONS = {
  meat: { x: -4.2, z: -0.6 }, grill: { x: 0, z: 2.05 }, desk: { x: 3, z: -2.4 }, desk2: { x: -2.9, z: -2.4 }, lift: { x: 4.9, z: 1.2 },
};
// Her geliştirmenin kademe fiyatı (cost) ve açıldığı bölüm (req). Hız ayarı buradan yapılır.
export const PADS = [
  { x: -3.6, z: 4.3, k: 1, name: 'Çanta', cost: [60, 180, 450, 1100, 2200, 4000], req: [1, 4, 6, 11, 15, 19] },
  { x: -1.2, z: 4.3, k: 1, name: 'Izgara', cost: [90, 220, 600, 1400, 2800, 5000], req: [2, 4, 8, 12, 16, 20] },
  { x: 1.2, z: 4.3, k: 1, name: 'Çırak', cost: [200, 1500, 3500, 7000], req: [3, 9, 14, 18] },
  { x: 3.6, z: 4.3, k: 1, name: 'Asansör', cost: [400, 2000, 4500], req: [5, 13, 17] },
  { x: -2.9, z: -2.05, k: 0.78, name: '2. Tezgâh', cost: [900], req: [7] },
  { x: 1.15, z: -2.05, k: 0.78, name: 'Kasiyer', cost: [1800], req: [10] },
];
export const GRILL_MAX = 40, QUEUE = 12, QUEUE2 = 6;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const actor = (x, z) => ({ x, z, r: 0, b: 0, wait: 0, speed: 0, dir: 0 });

export class Sim {
  constructor(saved, emit = () => {}, random = Math.random) {
    this.emit = emit; this.random = random;
    this.s = { level: 1, cash: 0, sold: 0, up: [0, 0, 0, 0, 0, 0], paid: [0, 0, 0, 0, 0, 0], raw: 0, ready: 0, stock: 0, till: 0, stock2: 0, till2: 0 };
    if (saved) for (const k in this.s) if (saved[k] !== undefined) this.s[k] = saved[k];
    this.player = actor(-2.4, 2.4);
    this.helpers = [];
    this.nextId = 0; this.queue = []; this.queue2 = []; this.timer2 = 1; this.till = 0;
    for (let i = 0; i < QUEUE; i++) this.queue.push(this.customer());
    for (let i = 0; i < QUEUE2; i++) this.queue2.push(this.customer(true));
    this.stick = { x: 0, z: 0 }; this.target = null;
    this.time = 0; this.timer = 1; this.cook = 0; this.combo = 0; this.expiry = 0;
    this.lift = { t: 0, total: 1, crate: 0, paid: 0, cool: 0 };
    // Elde veya asansörde kalan ürünler kaybolmasın
    if (saved?.hand) [this.player.r, this.player.b] = saved.hand;
    if (saved?.lift) [this.lift.paid, this.lift.crate, this.lift.cool] = saved.lift;
    this.syncHelpers();
  }
  data() {
    const back = this.helpers.reduce((n, h) => n + h.b, 0), raw = this.helpers.reduce((n, h) => n + h.r, 0);
    return { ...this.s, stock: this.s.stock + back, raw: Math.min(GRILL_MAX, this.s.raw + raw),
      hand: [this.player.r, this.player.b], lift: this.lift.t ? [this.lift.paid + this.lift.crate * this.liftPrice(), 0, this.coolTime] : [this.lift.paid, this.lift.crate, this.lift.cool] };
  }
  get easy() { return this.s.level <= EASY_LEVELS; }
  goal(l = this.s.level) { return l <= EASY_LEVELS ? [6, 8, 10, 12, 15][l - 1] : Math.min(60, 18 + 3 * (l - EASY_LEVELS)); }
  cap() { return 5 + 2 * this.s.up[0]; }
  cookTime() { return (this.easy ? 0.5 : 0.75) / (1 + this.s.up[1] * 0.3); }
  serveTime() { return this.easy ? 2.4 : 2.8; }
  unitPrice() { return 10; }
  get coolTime() { return 25; }
  liftSize() { return 4 + 2 * this.s.up[3]; }
  liftPrice() { return 13 + this.s.up[3] * 3; }
  liftOpen() { const L = this.lift; return this.s.up[3] > 0 && !L.t && !L.paid && L.cool <= 0; }
  desk2Open() { return this.s.up[4] > 0; }
  patienceMax() { return this.easy ? Infinity : Math.max(28, 50 - this.s.level); }
  price(i) { return PADS[i].cost[this.s.up[i]] || 0; }
  needLevel(i) { return PADS[i].req[this.s.up[i]] || 0; }
  open(i) { return this.price(i) > 0 && this.s.level >= this.needLevel(i); }
  customer(big) { // big: paket tezgâhının büyük siparişleri
    const l = this.s.level, max = l <= 2 ? 1 : l <= EASY_LEVELS ? 2 : Math.min(5, 1 + Math.floor(l / 4));
    return { id: this.nextId++, n: big ? 3 + Math.floor(this.random() * 3) : 1 + Math.floor(this.random() * max), style: Math.floor(this.random() * 8), vip: !big && this.random() < 0.1, big: !!big, wait: 0 };
  }
  syncHelpers() { while (this.helpers.length < this.s.up[2]) this.helpers.push(actor(-1 + this.helpers.length * 1.2, 2.6)); }

  at(a, st) {
    if (st === 'meat') return a.x < -3.35 && a.z < 1.9 && a.z > -1.6;
    if (st === 'desk') return a.z < -1.85 && a.x > -1.3;
    if (st === 'desk2') return this.desk2Open() && a.z < -1.85 && a.x <= -1.3;
    if (st === 'lift') return a.x > 4.2 && Math.abs(a.z - 1.2) < 1.5;
    const g = GRILL_BOX;
    return a.x > g.x0 - 1 && a.x < g.x1 + 1 && a.z > g.z0 - 1 && a.z < g.z1 + 1;
  }
  walk(a, t, dt, v) {
    // Yol ızgaradan geçiyorsa önce en uygun köşeye git
    const m = 0.38, g = { x0: GRILL_BOX.x0 - m, x1: GRILL_BOX.x1 + m, z0: GRILL_BOX.z0 - m, z1: GRILL_BOX.z1 + m };
    const hits = (p, q) => {
      let lo = 0, hi = 1;
      for (const [o, d, a0, a1] of [[p.x, q.x - p.x, g.x0, g.x1], [p.z, q.z - p.z, g.z0, g.z1]]) {
        if (Math.abs(d) < 1e-9) { if (o <= a0 || o >= a1) return false; continue; }
        const u = (a0 - o) / d, w = (a1 - o) / d;
        lo = Math.max(lo, Math.min(u, w)); hi = Math.min(hi, Math.max(u, w));
      }
      return hi - lo > 1e-4;
    };
    let goal = t;
    if (hits(a, t)) {
      const e = 0.06, cs = [[g.x0 - e, g.z0 - e], [g.x1 + e, g.z0 - e], [g.x0 - e, g.z1 + e], [g.x1 + e, g.z1 + e]].map(([x, z]) => ({ x, z }));
      let best = Infinity;
      for (const k of cs) {
        if (hits(a, k) || dist(a, k) < 0.05) continue;
        const cost = dist(a, k) + dist(k, t) + (hits(k, t) ? 3 : 0);
        if (cost < best) { best = cost; goal = k; }
      }
    }
    const d = dist(a, goal), step = Math.min(d, v * dt);
    if (d > 1e-3) { this.slide(a, (goal.x - a.x) / d * step, (goal.z - a.z) / d * step); a.dir = Math.atan2(goal.x - a.x, goal.z - a.z) || a.dir; }
    a.speed = d > 0.02 ? v : 0;
    return dist(a, t) < 0.06;
  }
  slide(a, dx, dz) {
    if (Math.hypot(dx, dz) > 1e-6) a.dir = Math.atan2(dx, dz);
    a.x = clamp(a.x + dx, BOUNDS.x0, BOUNDS.x1); a.z = clamp(a.z + dz, BOUNDS.z0, BOUNDS.z1);
    const m = 0.36, g = GRILL_BOX, l = a.x - (g.x0 - m), r = g.x1 + m - a.x, u = a.z - (g.z0 - m), b = g.z1 + m - a.z;
    if (l > 0 && r > 0 && u > 0 && b > 0) {
      const k = Math.min(l, r, u, b);
      if (k === l) a.x -= l; else if (k === r) a.x += r; else if (k === u) a.z -= u; else a.z += b;
    }
  }
  interact(a, bot, dt) {
    const s = this.s; a.wait -= dt; if (a.wait > 0) return;
    const max = bot ? 3 : this.cap(), who = bot ? 'bot' : 'player';
    if (this.at(a, 'meat') && !a.b && a.r < max) {
      a.r++; a.wait = 0.16; this.emit('meat', { a, who });
    } else if (this.at(a, 'grill') && (a.r && s.raw + s.ready < GRILL_MAX || !a.r && s.ready && a.b < max)) {
      if (a.r) { a.r--; s.raw++; a.wait = 0.1; this.emit('toGrill', { a, who }); }
      else { a.b++; s.ready--; a.wait = 0.1; this.emit('fromGrill', { a, who }); }
    } else if (this.at(a, 'desk')) {
      if (a.b && s.stock < 36) { a.b--; s.stock++; a.wait = 0.1; this.emit('toDesk', { a, who }); }
      else if (!bot && s.till) { const n = s.till; s.cash += n; s.till = 0; this.emit('cash', { a, n }); }
    } else if (this.at(a, 'desk2')) {
      if (a.b && s.stock2 < 18) { a.b--; s.stock2++; a.wait = 0.1; this.emit('toDesk', { a, who, two: true }); }
      else if (!bot && s.till2) { const n = s.till2; s.cash += n; s.till2 = 0; this.emit('cash', { a, n, two: true }); }
    } else if (this.at(a, 'lift') && s.up[3]) {
      const L = this.lift;
      if (!bot && L.paid) { s.cash += L.paid; this.emit('cash', { a, n: L.paid, lift: true }); L.paid = 0; L.cool = this.coolTime; }
      else if (a.b && this.liftOpen()) {
        a.b--; L.crate++; a.wait = 0.12; this.emit('toLift', { a, who });
        if (L.crate >= this.liftSize()) { L.total = L.t = 6; this.emit('liftGo', {}); }
      }
    }
  }
  // Pişmiş ürün en çok nerede gerekiyor?
  dropTo() {
    const s = this.s;
    if (s.stock < this.queue[0].n) return 'desk';
    if (this.desk2Open() && s.stock2 < this.queue2[0].n) return 'desk2';
    if (this.liftOpen() && s.stock >= 4) return 'lift';
    return this.desk2Open() && s.stock2 < s.stock && s.stock2 < 18 ? 'desk2' : 'desk';
  }
  brain(h) {
    const s = this.s;
    if (h.b && (h.b >= 3 || !s.ready && !s.raw)) return this.dropTo();
    if (h.b) return 'grill';
    if (h.r) return h.r >= 3 || !this.at(h, 'meat') ? 'grill' : 'meat';
    if (s.stock > 14 && (!this.desk2Open() || s.stock2 > 9) && !this.liftOpen()) return null;
    return s.ready || s.raw > 8 ? 'grill' : 'meat';
  }
  // Oyuncuya gösterilecek sıradaki iş
  hint() {
    const s = this.s, p = this.player;
    if (p.b) return this.dropTo();
    if (p.r >= this.cap() || p.r && !this.at(p, 'meat')) return 'grill';
    if (p.r) return 'meat';
    if (s.till) return 'desk';
    if (s.till2) return 'desk2';
    if (this.lift.paid) return 'lift';
    const i = PADS.findIndex((_, k) => this.open(k) && s.cash + s.paid[k] >= this.price(k));
    if (i >= 0) return i;
    return s.ready || s.raw ? 'grill' : 'meat';
  }
  update(dt) {
    const s = this.s, p = this.player; this.time += dt;
    const mag = Math.min(1, Math.hypot(this.stick.x, this.stick.z)), v = 4.6;
    if (mag > 0.08) {
      this.target = null; const k = v * dt * mag / Math.hypot(this.stick.x, this.stick.z);
      this.slide(p, this.stick.x * k, this.stick.z * k); p.speed = v * mag;
    } else if (this.target) { if (this.walk(p, this.target, dt, v)) { this.target = null; p.speed = 0; } } else p.speed = 0;
    this.interact(p, false, dt);

    this.pad = -1; // Geliştirme alanı: üstünde durunca para akar
    PADS.forEach((o, i) => {
      if (Math.abs(p.x - o.x) > 0.95 * o.k || Math.abs(p.z - o.z) > 0.8 * o.k || p.speed) return;
      this.pad = i; const cost = this.price(i); if (!this.open(i)) return;
      const need = cost - s.paid[i];
      if (need > 0 && s.cash > 0) {
        this.flow = (this.flow || 0) + cost / 0.7 * dt; const n = Math.min(Math.floor(this.flow), need, s.cash);
        if (n > 0) { this.flow -= n; s.cash -= n; s.paid[i] += n; this.emit('pay', { i }); }
      }
      if (s.paid[i] >= cost) { s.cash += s.paid[i] - cost; s.paid[i] = 0; s.up[i]++; this.flow = 0; this.syncHelpers(); this.emit('buy', { i }); }
    });

    const spots = { meat: [[-4.2, -1.1], [-4.3, 0.6], [-3.8, -0.3], [-3.7, 1.3]], grill: [[-2.6, 0.2], [2.2, 0.8], [-1, -1], [1, 2.1]], desk: [[1, -2.4], [3.4, -2.4], [2.2, -2.2], [4.4, -2.2]], desk2: [[-2.2, -2.4], [-3.6, -2.4], [-2.9, -2.1], [-4.2, -2.2]], lift: [[4.9, 0.5], [4.9, 1.9], [4.5, 1.2], [4.4, 0.2]] };
    this.helpers.forEach((h, i) => {
      const d = this.brain(h);
      if (d) { const [x, z] = spots[d][i % 4]; this.walk(h, { x, z }, dt, 2.5); } else h.speed = 0;
      this.interact(h, true, dt);
    });

    if (s.raw) { this.cook += dt; if (this.cook > this.cookTime()) { this.cook = 0; s.raw--; s.ready++; this.emit('cooked', {}); } }
    const L = this.lift;
    if (L.t > 0) { L.t = Math.max(0, L.t - dt); if (!L.t && L.crate) { L.paid += L.crate * this.liftPrice(); L.crate = 0; this.emit('liftBack', {}); } } else if (!L.paid) L.cool = Math.max(0, L.cool - dt);
    if (s.up[5] && s.till + s.till2) { this.till += dt; if (this.till > 3) { this.till = 0; const n = s.till + s.till2; s.cash += n; s.till = s.till2 = 0; this.emit('cashier', { n }); } }

    const q = this.queue[0]; this.timer -= dt;
    if (this.timer <= 0) {
      if (s.stock >= q.n) this.serve(q);
      else { q.wait += dt; if (q.wait > this.patienceMax()) { this.queue.shift(); this.queue.push(this.customer()); this.combo = 0; this.timer = 1; this.emit('angry', { q }); } }
    }
    if (this.desk2Open() && (this.timer2 -= dt) <= 0 && s.stock2 >= this.queue2[0].n) {
      const b = this.queue2.shift(), n = b.n * 15; this.queue2.push(this.customer(true)); this.timer2 = 5; s.stock2 -= b.n; s.till2 += n; this.emit('sale', { q: b, n }); this.sold();
    }
  }
  serve(q) {
    const s = this.s; this.queue.shift(); this.timer = this.serveTime(); s.stock -= q.n;
    this.combo = this.time < this.expiry ? Math.min(5, this.combo + 1) : 1; this.expiry = this.time + 7;
    const n = q.n * (this.unitPrice() + this.combo - 1) * (q.vip ? 2 : 1); s.till += n;
    this.queue.push(this.customer()); this.emit('sale', { q, n }); this.sold();
  }
  sold() {
    const s = this.s; if (++s.sold < this.goal()) return;
    const bonus = 20 + 10 * s.level; s.cash += bonus; s.sold = 0; s.level++;
    this.emit('level', { bonus, news: PADS.filter((o, i) => this.needLevel(i) === s.level).map(o => o.name) });
  }
}

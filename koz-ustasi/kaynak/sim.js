// Oyun kuralları. Grafikten bağımsızdır; node ile sınanabilir. Birim: metre.
export const EASY_LEVELS = 5;
export const BOUNDS = { x0: -4.6, x1: 5.3, z0: -2.75, z1: 5.3 };
export const GRILL_BOX = { x0: -1.95, x1: 1.55, z0: -0.35, z1: 1.35 };
export const STATIONS = {
  meat: { x: -4.2, z: -0.8 }, grill: { x: 0, z: 2.05 }, desk: { x: 2, z: -2.4 }, lift: { x: 4.9, z: 1.2 },
};
export const PADS = [
  { x: -3.6, z: 4.3, name: 'Çanta', cost: 60, max: 5 },
  { x: -1.2, z: 4.3, name: 'Izgara', cost: 90, max: 5 },
  { x: 1.2, z: 4.3, name: 'Çırak', cost: 150, max: 3 },
  { x: 3.6, z: 4.3, name: 'Asansör', cost: 210, max: 3 },
];
export const GRILL_MAX = 40, QUEUE = 12;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const actor = (x, z) => ({ x, z, r: 0, b: 0, wait: 0, speed: 0, dir: 0 });

export class Sim {
  constructor(saved, emit = () => {}, random = Math.random) {
    this.emit = emit; this.random = random;
    this.s = { level: 1, cash: 0, sold: 0, up: [0, 0, 0, 0], paid: [0, 0, 0, 0], raw: 0, ready: 0, stock: 0, till: 0 };
    if (saved) for (const k in this.s) if (saved[k] !== undefined) this.s[k] = saved[k];
    this.player = actor(-2.4, 2.4);
    this.helpers = [];
    this.nextId = 0; this.queue = [];
    for (let i = 0; i < QUEUE; i++) this.queue.push(this.customer());
    this.stick = { x: 0, z: 0 }; this.target = null;
    this.time = 0; this.timer = 1; this.cook = 0; this.combo = 0; this.expiry = 0;
    this.lift = { t: 0, total: 1, crate: 0, paid: 0 };
    // Elde veya asansörde kalan ürünler kaybolmasın
    if (saved?.hand) [this.player.r, this.player.b] = saved.hand;
    if (saved?.liftPaid) this.lift.paid = saved.liftPaid;
    this.syncHelpers();
  }
  data() {
    const back = this.helpers.reduce((n, h) => n + h.b, 0), raw = this.helpers.reduce((n, h) => n + h.r, 0);
    return { ...this.s, stock: this.s.stock + back, raw: Math.min(GRILL_MAX, this.s.raw + raw),
      hand: [this.player.r, this.player.b], liftPaid: this.lift.paid + this.lift.crate * this.liftPrice() };
  }
  get easy() { return this.s.level <= EASY_LEVELS; }
  goal(l = this.s.level) { return l <= EASY_LEVELS ? 1 + 2 * l : Math.min(45, 2 * l + 2); }
  cap() { return 8 + 3 * this.s.up[0]; }
  cookTime() { return (this.easy ? 0.15 : 0.3) / (1 + this.s.up[1] * 0.45); }
  unitPrice() { return this.easy ? 14 : 9; }
  liftPrice() { return 12 + this.s.up[3] * 3; }
  patienceMax() { return this.easy ? Infinity : Math.max(16, 34 - this.s.level); }
  price(i) { const n = this.s.up[i]; return n >= PADS[i].max ? 0 : Math.round(PADS[i].cost * (n + 1) ** 1.7 * (this.easy ? 0.5 : 1) / 5) * 5; }
  customer() {
    const l = this.s.level, max = l <= 2 ? 1 : l <= EASY_LEVELS ? 2 : Math.min(6, 1 + Math.floor(l / 2));
    return { id: this.nextId++, n: 1 + Math.floor(this.random() * max), style: Math.floor(this.random() * 8), vip: this.random() < 0.15, wait: 0 };
  }
  syncHelpers() { while (this.helpers.length < this.s.up[2]) this.helpers.push(actor(-1 + this.helpers.length * 1.2, 2.6)); }

  at(a, st) {
    if (st === 'meat') return a.x < -3.35 && a.z < 1.9;
    if (st === 'desk') return a.z < -1.85 && a.x > -0.8;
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
    const max = bot ? 5 : this.cap(), who = bot ? 'bot' : 'player';
    if (this.at(a, 'meat') && !a.b && a.r < max) {
      a.r++; a.wait = 0.07; this.emit('meat', { a, who });
    } else if (this.at(a, 'grill') && (a.r && s.raw + s.ready < GRILL_MAX || !a.r && s.ready && a.b < max)) {
      if (a.r) { a.r--; s.raw++; a.wait = 0.06; this.emit('toGrill', { a, who }); }
      else { a.b++; s.ready--; a.wait = 0.06; this.emit('fromGrill', { a, who }); }
    } else if (this.at(a, 'desk')) {
      if (a.b && s.stock < 60) { a.b--; s.stock++; a.wait = 0.06; this.emit('toDesk', { a, who }); }
      else if (!bot && s.till) { const n = s.till; s.cash += n; s.till = 0; this.emit('cash', { a, n }); }
    } else if (!bot && this.at(a, 'lift') && s.up[3] && !this.lift.t) {
      const L = this.lift;
      if (L.paid) { s.cash += L.paid; this.emit('cash', { a, n: L.paid, lift: true }); L.paid = 0; }
      if (a.b) { L.crate = a.b; a.b = 0; L.total = L.t = 5.5 - s.up[3]; this.emit('liftGo', { a, n: L.crate }); }
    }
  }
  brain(h) {
    const s = this.s;
    if (h.b >= 5 || h.b && !s.ready && !s.raw) return 'desk';
    if (h.b) return 'grill';
    if (h.r) return h.r >= 5 || !this.at(h, 'meat') ? 'grill' : 'meat';
    if (s.stock > 40) return null;
    return s.ready || s.raw > 8 ? 'grill' : 'meat';
  }
  // Oyuncuya gösterilecek sıradaki iş
  hint() {
    const s = this.s, p = this.player;
    if (p.b) return 'desk';
    if (p.r >= this.cap() || p.r && !this.at(p, 'meat')) return 'grill';
    if (p.r) return 'meat';
    if (s.till) return 'desk';
    if (this.lift.paid) return 'lift';
    const i = PADS.findIndex((_, k) => this.price(k) && s.cash + s.paid[k] >= this.price(k));
    if (i >= 0) return i;
    return s.ready || s.raw ? 'grill' : 'meat';
  }
  update(dt) {
    const s = this.s, p = this.player; this.time += dt;
    const mag = Math.min(1, Math.hypot(this.stick.x, this.stick.z)), v = 5.2;
    if (mag > 0.08) {
      this.target = null; const k = v * dt * mag / Math.hypot(this.stick.x, this.stick.z);
      this.slide(p, this.stick.x * k, this.stick.z * k); p.speed = v * mag;
    } else if (this.target) { if (this.walk(p, this.target, dt, v)) { this.target = null; p.speed = 0; } } else p.speed = 0;
    this.interact(p, false, dt);

    this.pad = -1; // Geliştirme alanı: üstünde durunca para akar
    PADS.forEach((o, i) => {
      if (Math.abs(p.x - o.x) > 0.95 || Math.abs(p.z - o.z) > 0.8 || p.speed) return;
      this.pad = i; const cost = this.price(i); if (!cost) return;
      const need = cost - s.paid[i];
      if (need > 0 && s.cash > 0) {
        this.flow = (this.flow || 0) + cost / 0.7 * dt; const n = Math.min(Math.floor(this.flow), need, s.cash);
        if (n > 0) { this.flow -= n; s.cash -= n; s.paid[i] += n; this.emit('pay', { i }); }
      }
      if (s.paid[i] >= cost) { s.cash += s.paid[i] - cost; s.paid[i] = 0; s.up[i]++; this.flow = 0; this.syncHelpers(); this.emit('buy', { i }); }
    });

    const spots = { meat: [[-4.2, -1.8], [-4.3, 0.6], [-3.8, -0.4]], grill: [[-2.6, 0.2], [2.2, 0.8], [-1, -1]], desk: [[1, -2.4], [3.4, -2.4], [2.2, -2.2]] };
    this.helpers.forEach((h, i) => {
      const d = this.brain(h);
      if (d) { const [x, z] = spots[d][i % 3]; this.walk(h, { x, z }, dt, 3.1); } else h.speed = 0;
      this.interact(h, true, dt);
    });

    if (s.raw) { this.cook += dt; if (this.cook > this.cookTime()) { this.cook = 0; s.raw--; s.ready++; this.emit('cooked', {}); } }
    const L = this.lift;
    if (L.t > 0) { L.t = Math.max(0, L.t - dt); if (!L.t) { L.paid += L.crate * this.liftPrice(); L.crate = 0; this.emit('liftBack', {}); } }

    const q = this.queue[0]; this.timer -= dt;
    if (this.timer <= 0) {
      if (s.stock >= q.n) this.serve(q);
      else { q.wait += dt; if (q.wait > this.patienceMax()) { this.queue.shift(); this.queue.push(this.customer()); this.combo = 0; this.timer = 0.8; this.emit('angry', { q }); } }
    }
  }
  serve(q) {
    const s = this.s; this.queue.shift(); this.timer = this.easy ? 0.8 : 1.1; s.stock -= q.n;
    this.combo = this.time < this.expiry ? Math.min(5, this.combo + 1) : 1; this.expiry = this.time + 4;
    const n = q.n * (this.unitPrice() + this.combo) * (q.vip ? 2 : 1); s.till += n; s.sold++;
    this.emit('sale', { q, n });
    if (s.sold >= this.goal()) {
      const bonus = 40 + 10 * s.level; s.cash += bonus; s.sold = 0; s.level++;
      this.emit('level', { bonus });
    }
    this.queue.push(this.customer());
  }
}

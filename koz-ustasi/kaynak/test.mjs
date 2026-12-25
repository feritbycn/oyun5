import assert from 'node:assert/strict'; import { Sim, STATIONS, PADS, EASY_LEVELS } from './sim.js';
const seeded = n => () => (n = n * 16807 % 2147483647) / 2147483647;
function bot(sim, until, limit) { let t = 0; const at = [0]; while (sim.s.level < until && t < limit) { const h = sim.hint(), g = typeof h === 'number' ? PADS[h] : STATIONS[h], p = sim.player; if (Math.hypot(p.x - g.x, p.z - g.z) > .08) sim.target = { ...g }; const l = sim.s.level; sim.update(1 / 60); t += 1 / 60; if (sim.s.level > l) at.push(Math.round(t)); for (const v of [sim.s.cash, sim.s.raw, sim.s.ready, sim.s.stock, sim.s.till, p.x, p.z]) assert(Number.isFinite(v)); assert(sim.s.cash >= 0 && sim.s.raw + sim.s.ready <= 40); } return at; }
for (const k of [1, 42, 777]) {
  let angry = 0, lifts = 0; const sim = new Sim(null, e => { if (e === 'angry') angry++; if (e === 'liftGo') lifts++; }, seeded(k)), at = bot(sim, EASY_LEVELS + 1, 1800);
  assert.equal(sim.s.level, EASY_LEVELS + 1, 'ilk 5 bölüm bitmeli'); assert.equal(angry, 0); assert(at.at(-1) > 120, 'ilk 5 bölüm çok hızlı geçilmemeli');
  console.log('ilk 5 bölüm (sn):', at.join(' '), 'para', sim.s.cash, 'geliştirmeler', sim.s.up.join('/'));
  const b = bot(sim, 16, 7200); assert.equal(sim.s.level, 16); assert(sim.s.up[4] && sim.s.up[5] && lifts > 3); assert(PADS.some((_, i) => sim.price(i)), '16. bölümde hâlâ alınacak şey olmalı');
  console.log('6-15 (sn):', b.join(' '), 'para', sim.s.cash, 'giden', angry, 'asansör', lifts, 'geliştirmeler', sim.s.up.join('/'));
  const c = new Sim(JSON.parse(JSON.stringify(sim.data())), () => {}, seeded(3)); assert.equal(c.s.level, 16); assert.deepEqual(c.s.up, sim.s.up);
}
{ const s = new Sim({ level: 8 }); let a = 0; s.emit = e => { if (e === 'angry') a++; }; for (let i = 0; i < 60 * 90; i++) s.update(1 / 60); assert(a >= 1, 'altıncı bölümden sonra sabır işlemeli'); }
{ const s = new Sim({ level: 5, up: [0, 0, 0, 1, 0, 0] }); Object.assign(s.player, { ...STATIONS.lift, b: 6 }); for (let i = 0; i < 600; i++) s.update(1 / 60); assert.equal(s.s.cash, 6 * s.liftPrice(), 'asansör teslim edip para getirmeli'); assert(!s.liftOpen()); for (let i = 0; i < 1600; i++) s.update(1 / 60); assert(s.liftOpen(), 'yeni sokak siparişi gelmeli'); }
{ const s = new Sim({ level: 1, cash: 9999 }); Object.assign(s.player, { x: PADS[3].x, z: PADS[3].z }); for (let i = 0; i < 200; i++) s.update(1 / 60); assert.equal(s.s.cash, 9999, 'kilitli geliştirme para almamalı'); }
{ const s = new Sim(); Object.assign(s.player, { x: -2.6, z: .5 }); s.target = { x: 2.6, z: .5 }; for (let i = 0; i < 240; i++) s.update(1 / 60); assert(Math.abs(s.player.x - 2.6) < .1, 'ızgaranın çevresinden dolaşmalı'); }
console.log('Tüm testler geçti');

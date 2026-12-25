import fxWav from './sesler/fx.wav'; import saleWav from './sesler/sale.wav'; import grillWav from './sesler/grill.wav';
// [dosya, başlangıç, süre, hız, ses]
const CUES = { pick: [0, .755, .18, 1, .5], put: [0, .755, .18, .68, .45], sale: [1, 0, 1.45, 1, .4], buy: [0, 3.42, 1.52, 1.1, .6], cash: [0, 4.12, .74, 1.36, .6], sizzle: [2, 0, 1.45, 1, .28] };
let ctx, buf = [], last = {}; export const audio = { muted: false };
export function unlock() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  if (!ctx) { ctx = new A(); [fxWav, saleWav, grillWav].forEach((d, i) => ctx.decodeAudioData(new Uint8Array(d).buffer).then(b => buf[i] = b, () => {})); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export const suspend = () => { if (ctx) ctx.suspend().catch(() => {}); };
export function play(name) {
  const [i, at, len, rate, vol] = CUES[name]; if (audio.muted || !ctx || !buf[i]) return;
  const t = ctx.currentTime; if (t - (last[name] ?? -9) < (name === 'sizzle' ? .9 : .05)) return; last[name] = t;
  const a = ctx.createBufferSource(), g = ctx.createGain(); a.buffer = buf[i]; a.playbackRate.value = rate * (.96 + Math.random() * .08);
  g.gain.value = vol; g.gain.setTargetAtTime(0, t + len / rate * .8, .03); a.connect(g).connect(ctx.destination); a.start(0, at, len);
}

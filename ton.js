// Geräusche und Musik. Alles wird live erzeugt, ohne fremde Dateien.
let c, master, mus, fx, buf, on = false, an = false, timer = null, takt = 0;
export const vol = { music: .5, fx: .8 };
const g = (v, to) => { const x = c.createGain(); x.gain.value = v; x.connect(to); return x; };
function tone(f, t, d, type, v, to = fx) { if (!on) return; const o = c.createOscillator(), a = c.createGain(), n = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f[0], n); f.slice(1).forEach((x, i) => o.frequency.linearRampToValueAtTime(x, n + d * (i + 1) / (f.length - 1))); a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(v, n + Math.min(.02, d * .2)); a.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(a).connect(to); o.start(n); o.stop(n + d + .05); }
function burst(t, d, freq, v, q = 1, to = fx) { if (!on) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), n = c.currentTime + t; s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + d); s.connect(f).connect(a).connect(to); s.start(n, Math.random() * 2); s.stop(n + d); }
export function start() {
  try { c = c || new (window.AudioContext || window.webkitAudioContext)(); c.resume(); } catch { return false; }
  if (!master) { master = g(.9, c.destination); mus = g(vol.music, master); fx = g(vol.fx, master); buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  on = true; const m = an; an = false; musik(m); return true;
}
export function stop() { on = false; clearTimeout(timer); timer = null; if (c) c.suspend(); }
export const isOn = () => on;
export function level() { if (!master) return; mus.gain.setTargetAtTime(vol.music, c.currentTime, .1); fx.gain.setTargetAtTime(vol.fx, c.currentTime, .1); }
export const wirbel = d => { for (let t = 0; t < d; t += .055) burst(t, .07, 190 + Math.random() * 60, .1 + .28 * t / d, .9); };
export const blatt = () => { burst(0, .28, 3000, .5, .6); burst(.12, .2, 1800, .3, .6); };
export const ding = () => { [0, .07, .15, .21, .3].forEach(t => burst(t, .03, 2400 + Math.random() * 800, .4, 2)); tone([1760, 1755], .42, 1.2, 'sine', .22); };
export const presse = d => { for (let t = 0, i = 0; t < d; t += .19, i++) { burst(t, .08, i % 2 ? 420 : 230, .45, 1.2); if (i % 4 === 0) tone([92, 70], t, .14, 'sawtooth', .16); } };
export const knuellen = () => { for (let i = 0; i < 16; i++) burst(i * .045 + Math.random() * .03, .06, 2000 + Math.random() * 3500, .45, 1.5); tone([180, 60], .95, .2, 'triangle', .4); };
export const tusch = () => { [[262, 330, 392, 0], [262, 330, 392, .16], [349, 440, 523, .36]].forEach(([a, b, c, t], i) => [a, b, c].forEach(f => tone([f, f], t, i === 2 ? 1.6 : .14, 'sawtooth', .1))); burst(.36, 1.2, 6000, .2, .5); };
export const wuff = () => [0, .3].forEach(t => { tone([420, 210], t, .13, 'sawtooth', .2); burst(t, .1, 700, .35, 1); });
export const applaus = (d = 2.6) => { for (let t = 0; t < d; t += .035) burst(t + Math.random() * .04, .07, 900 + Math.random() * 1500, .16 * Math.min(1, t * 3 + .3) * Math.min(1, (d - t) * 1.2 + .1), .9); };
// Beschwingte Redaktionsmusik: laufender Bass, Becken, freche Melodie
const B = [[98, 123, 147, 165], [131, 165, 196, 220], [98, 123, 147, 123], [147, 139, 131, 123]], M = [[392, 0, 494, 587], [0, 523, 494, 440], [392, 440, 0, 494], [587, 0, 554, 523]];
export function musik(x) {
  if (x === an && (timer || !x)) return; an = x; clearTimeout(timer); timer = null; if (!x || !on) return;
  const go = () => { const k = takt++ % 8, b = B[k % 4], m = M[(k * 3) % 4], L = 1.9, q = L / 4; b.forEach((f, i) => { tone([f, f * .995], i * q, .4, 'triangle', .34, mus); burst(i * q, .04, 7000, .07, 1, mus); if (i % 2) burst(i * q + q * .66, .03, 7000, .05, 1, mus); }); if (k > 3) m.forEach((f, i) => f && tone([f, f * 1.004], i * q + (i % 2 ? q * .1 : 0), .22, 'square', .035, mus)); timer = setTimeout(go, L * 1000); };
  go();
}

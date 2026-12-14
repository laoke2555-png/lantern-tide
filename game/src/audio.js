// Synthesised sound, no audio files: plucks, splashes, a reel click.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, gain = 0.15, freq = 900) {
  if (muted) return; const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  cast:   () => noise(0.35, 0.05, 2400),
  splash: () => noise(0.3, 0.16, 700),
  nibble: () => tone(620, 0.09, 'sine', 0.06),
  bite:   () => { tone(880, 0.12, 'triangle', 0.14); tone(1320, 0.16, 'triangle', 0.1); },
  hook:   () => { noise(0.4, 0.2, 900); tone(220, 0.25, 'triangle', 0.12, 160); },
  reel:   () => tone(1400 + Math.random() * 300, 0.03, 'square', 0.015),
  snap:   () => { tone(1800, 0.08, 'square', 0.08, -1400); noise(0.2, 0.1, 1600); },
  catch:  (rarity) => [523, 659, 784, 1046].slice(0, 2 + rarity).forEach((f, i) =>
              setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 110)),
  coin:   () => { tone(1568, 0.1, 'square', 0.05); setTimeout(() => tone(2093, 0.22, 'square', 0.05), 70); },
  deny:   () => tone(196, 0.2, 'triangle', 0.1, -60),
};

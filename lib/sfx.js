/* sfx.js - all sound effects are synthesised with the Web Audio API,
   so the app ships no audio files and works offline. */
let ctx = null;
let muted = false;

export function setMuted(v) { muted = !!v; }
export function isMuted() { return muted; }

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** one shaped tone */
function tone(freq, start, dur, type = "sine", gain = 0.16, slideTo = null) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.03);
}

function noise(start, dur, gain = 0.05) {
  const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(g).connect(c.destination);
  src.start(c.currentTime + start);
}

export const sfx = {
  tap()      { if (muted) return; tone(440, 0, 0.055, "triangle", 0.07); },
  select()   { if (muted) return; tone(620, 0, 0.06, "triangle", 0.08); },
  correct()  { if (muted) return; tone(660, 0, 0.1, "sine", 0.14); tone(880, 0.08, 0.14, "sine", 0.13); tone(1320, 0.17, 0.2, "sine", 0.08); },
  wrong()    { if (muted) return; tone(200, 0, 0.16, "sawtooth", 0.09, 120); tone(150, 0.07, 0.2, "square", 0.05); },
  pop()      { if (muted) return; tone(900, 0, 0.07, "sine", 0.1, 1500); },
  xp()       { if (muted) return; tone(1050, 0, 0.07, "triangle", 0.08); tone(1400, 0.06, 0.09, "triangle", 0.06); },
  complete() { if (muted) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.3, "sine", 0.13)); noise(0.42, 0.3, 0.035); },
  levelUp()  { if (muted) return; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.35, "triangle", 0.12)); },
  streak()   { if (muted) return; tone(300, 0, 0.3, "sine", 0.07, 900); noise(0, 0.25, 0.03); },
  unlock()   { if (muted) return; tone(392, 0, 0.12, "triangle", 0.1); tone(587, 0.1, 0.18, "triangle", 0.1); }
};

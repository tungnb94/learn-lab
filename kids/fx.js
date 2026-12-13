// Sound effects (WebAudio, no files) and confetti.
let ctx = null, on = true;
export function soundOn(v) { on = v; }
export function unlockAudio() {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
  } catch (e) { ctx = null; }
}
function tone(freq, dur, { type = "sine", gain = 0.18, when = 0, to = null } = {}) {
  if (!ctx || !on) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  tap: () => tone(660, 0.08, { gain: 0.08 }),
  pop: () => { tone(420, 0.12, { to: 900, gain: 0.16 }); },
  drop: () => tone(180, 0.14, { type: "triangle", to: 120, gain: 0.2 }),
  ting: () => { tone(1568, 0.9, { gain: 0.14 }); tone(2093, 0.7, { gain: 0.07, when: 0.02 }); },
  retry: () => { tone(392, 0.18, { type: "triangle", gain: 0.12 }); tone(330, 0.26, { type: "triangle", gain: 0.12, when: 0.16 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, { type: "triangle", gain: 0.13, when: i * 0.11 })),
  star: () => tone(880, 0.25, { to: 1760, gain: 0.1 }),
};

export function confetti(n = 110) {
  if (typeof document === "undefined") return;
  const c = document.createElement("canvas");
  c.className = "confetti";
  const W = c.width = innerWidth, H = c.height = innerHeight;
  document.body.appendChild(c);
  const g = c.getContext("2d");
  const cols = ["#FFD54F", "#EF5350", "#42A5F5", "#66BB6A", "#AB47BC", "#FF9800", "#26C6DA"];
  const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10, r: 5 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4 }));
  const t0 = performance.now();
  const frame = (t) => {
    const k = (t - t0) / 1000;
    g.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - k / 2.2); g.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * 0.66); g.restore();
    }
    if (k < 2.2) requestAnimationFrame(frame); else c.remove();
  };
  requestAnimationFrame(frame);
}

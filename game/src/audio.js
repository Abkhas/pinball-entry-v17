// audio.js — every scored event has its own voice, all synthesized with
// WebAudio, no files. The flipper snaps, the bumpers thock, the rail
// chimes, the grove rings a bell, the jackpot plays an arpeggio.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  flipper() { tone(220, 0.07, 'square', 0.06, 180); },
  flipperHit() { tone(180, 0.05, 'square', 0.05, 120); },
  launch() { tone(160, 0.25, 'sine', 0.1, 420); },
  target() { tone(660, 0.06, 'triangle', 0.1); },
  bumper() { tone(140, 0.09, 'square', 0.1, -40); },
  grove() { tone(880, 0.3, 'sine', 0.12); tone(1320, 0.4, 'sine', 0.07); },
  rail() { tone(1046, 0.18, 'sine', 0.1); tone(1568, 0.24, 'sine', 0.08); },
  jackpot() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 70)); },
  drain() { tone(320, 0.4, 'sawtooth', 0.06, -220); },
  save() { tone(520, 0.2, 'sine', 0.1, 260); },
  lock() { tone(740, 0.15, 'triangle', 0.1); tone(988, 0.2, 'triangle', 0.1); },
  wizard() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.11), i * 90)); },
  toggleMute() { muted = !muted; return muted; },
};

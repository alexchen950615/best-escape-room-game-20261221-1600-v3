// Synthesized WebAudio: glasshouse ambience (soft birdsong chirps, water drips),
// chime notes, clicks, clunks and the noon bell. No audio files, works offline.
let ctx = null;
let muted = false;
let ambienceTimer = null;

export function setMuted(value) {
  muted = value;
  if (muted) stopAmbience();
  return muted;
}
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, gain = 0.12, freq = 900, when = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.1); },
  pickup() { tone(880, 0.12, 'triangle', 0.14); tone(1320, 0.16, 'triangle', 0.12, 0.07); },
  denied() { tone(180, 0.22, 'square', 0.06); tone(150, 0.26, 'square', 0.06, 0.1); },
  snip() { noise(0.09, 0.2, 3200); noise(0.09, 0.18, 2600, 0.14); },
  valve() { noise(0.9, 0.16, 700); tone(220, 0.7, 'sawtooth', 0.03, 0, 110); },
  steam() { noise(1.4, 0.14, 1400); },
  keypad() { tone(1046, 0.09, 'square', 0.05); },
  unlock() { tone(523, 0.14, 'triangle', 0.15); tone(659, 0.14, 'triangle', 0.15, 0.11); tone(784, 0.3, 'triangle', 0.16, 0.22); },
  clunk() { tone(90, 0.25, 'sine', 0.3); noise(0.12, 0.12, 300); },
  gear() { for (let i = 0; i < 6; i++) tone(340 + i * 40, 0.06, 'square', 0.045, i * 0.09); },
  oil() { tone(500, 0.35, 'sine', 0.1, 0, 240); },
  melt() { noise(0.8, 0.08, 2400); tone(1175, 0.5, 'sine', 0.08, 0.1, 1568); },
  wind() { for (let i = 0; i < 4; i++) tone(196 + i * 49, 0.16, 'triangle', 0.13, i * 0.13); },
  bell() { tone(392, 2.2, 'sine', 0.22); tone(587, 1.6, 'sine', 0.1); tone(784, 1.1, 'sine', 0.06); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, i * 0.16)); },
  chime(freq) { tone(freq, 1.1, 'sine', 0.2); tone(freq * 2, 0.5, 'sine', 0.06); },
};

// Gentle loop: occasional birdsong chirp + irrigation drip, very quiet.
export function startAmbience() {
  if (muted || ambienceTimer) return;
  const chirp = () => {
    if (muted) return;
    const base = 2400 + Math.random() * 900;
    tone(base, 0.12, 'sine', 0.025, 0, base * 1.25);
    tone(base * 1.1, 0.1, 'sine', 0.02, 0.16, base * 0.9);
    if (Math.random() < 0.6) tone(1500, 0.18, 'sine', 0.03, 0.5, 700); // drip
    ambienceTimer = setTimeout(chirp, 3500 + Math.random() * 4500);
  };
  ambienceTimer = setTimeout(chirp, 1200);
}
export function stopAmbience() {
  if (ambienceTimer) clearTimeout(ambienceTimer);
  ambienceTimer = null;
}

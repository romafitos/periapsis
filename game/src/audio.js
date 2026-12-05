// audio.js — a tiny WebAudio synth: no sound files, every cue is built from
// oscillators and noise. Silent until the first key press (browsers require
// a gesture) and always silent while a screenshot scene renders.

let ctx = null;
let master = null;
let engine = null;
let muted = false;

/** Create the audio graph on the first user gesture. */
export function unlockAudio() {
  if (ctx || muted) return;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.32;
  master.connect(ctx.destination);
}

/** Turn every cue off (screenshot scenes) or back on. */
export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = value ? 0 : 0.32;
}

/** One enveloped oscillator note. */
function tone(freq, length, type = 'sine', gain = 0.5, slideTo = 0, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(env);
  env.connect(master);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

/** A short burst of filtered noise (impacts, jumps). */
function noise(length, cutoff, gain = 0.4) {
  if (!ctx || muted) return;
  const frames = Math.floor(ctx.sampleRate * length);
  const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let s = 12345;
  for (let i = 0; i < frames; i += 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    data[i] = ((s / 0x7fffffff) * 2 - 1) * (1 - i / frames);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter);
  filter.connect(env);
  env.connect(master);
  src.start();
}

/** The engine hum follows the throttle. */
export function setEngine(on) {
  if (!ctx || muted) return;
  if (!engine) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 52;
    g.gain.value = 0;
    osc.connect(g);
    g.connect(master);
    osc.start();
    engine = { osc, g };
  }
  engine.g.gain.setTargetAtTime(on ? 0.08 : 0, ctx.currentTime, 0.05);
}

export function playScan() { tone(220, 0.9, 'sine', 0.35, 880); }
export function playPing(level) { tone(level === 2 ? 1320 : level === 1 ? 990 : 760, 0.25, 'triangle', 0.3); }
export function playPass(chain) { tone(330 + chain * 110, 0.35, 'triangle', 0.4, 660 + chain * 220); }
export function playBreak() { tone(300, 0.4, 'square', 0.18, 90); }
export function playFind(relic) {
  tone(523, 0.25, 'triangle', 0.35);
  tone(659, 0.25, 'triangle', 0.35, 0, 0.12);
  tone(relic ? 1047 : 784, 0.5, 'triangle', 0.4, 0, 0.24);
}
export function playHit() { noise(0.4, 900, 0.6); tone(90, 0.4, 'square', 0.25, 40); }
export function playDock() { tone(440, 0.2, 'sine', 0.3); tone(880, 0.3, 'sine', 0.3, 0, 0.15); }
export function playJump() { noise(0.9, 2400, 0.35); tone(110, 1.0, 'sawtooth', 0.2, 1760); }
export function playLand() { noise(0.3, 400, 0.4); tone(160, 0.3, 'sine', 0.3, 80); }
export function playAlarm() { tone(880, 0.15, 'square', 0.15); tone(660, 0.15, 'square', 0.15, 0, 0.18); }

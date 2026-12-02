// Sunpetal Acres — tiny WebAudio synth: every sound is generated, no audio files.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.08, when = 0, low = 1200) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.08); },
  till() { noiseBurst(0.12, 0.12, 0, 500); tone(140, 0.1, 'sine', 0.06); },
  plant() { tone(520, 0.12, 'sine', 0.1); tone(780, 0.14, 'sine', 0.08, 0.07); },
  water() { noiseBurst(0.35, 0.1, 0, 2600); tone(900, 0.3, 'sine', 0.04, 0, 500); },
  harvest() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.08); tone(784, 0.2, 'triangle', 0.12, 0.16); },
  coin() { tone(988, 0.1, 'square', 0.05); tone(1319, 0.22, 'square', 0.05, 0.08); },
  error() { tone(180, 0.18, 'sawtooth', 0.07, 0, 120); },
  clear() { noiseBurst(0.15, 0.1, 0, 900); tone(330, 0.12, 'triangle', 0.08, 0.05); },
  refill() { noiseBurst(0.4, 0.09, 0, 3200); tone(440, 0.35, 'sine', 0.05, 0.05, 880); },
  quest() { tone(523, 0.14, 'triangle', 0.1); tone(659, 0.14, 'triangle', 0.1, 0.1); tone(784, 0.14, 'triangle', 0.1, 0.2); tone(1047, 0.28, 'triangle', 0.12, 0.3); },
  sleep() { tone(392, 0.3, 'sine', 0.08); tone(330, 0.3, 'sine', 0.08, 0.22); tone(262, 0.5, 'sine', 0.08, 0.44); },
  season() { tone(523, 0.18, 'triangle', 0.1); tone(587, 0.18, 'triangle', 0.1, 0.12); tone(659, 0.18, 'triangle', 0.1, 0.24); tone(784, 0.4, 'triangle', 0.11, 0.36); },
};

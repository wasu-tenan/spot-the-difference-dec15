// sound.js — every noise in Teluk Arang is synthesised with WebAudio:
// a chime arpeggio for a find, a soft thud for a wrong tap, the harbour
// bell when a scene is complete, and a slow pad under the night scenes.
// No audio files, nothing to download; M mutes the lot.

let context = null;
let muted = false;
let padNodes = null;

function audio() {
  if (!context) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    context = new Factory();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopPad();
  return muted;
}

// One shaped tone: quick attack, gentle exponential decay.
function tone(frequency, { type = 'sine', gain = 0.16, length = 0.4, delay = 0 } = {}) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// A find rings brighter as the streak grows: pentatonic steps up the scale.
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function playFind(streak = 1) {
  const step = PENTATONIC[Math.min(streak - 1, PENTATONIC.length - 1)];
  tone(step, { type: 'triangle', gain: 0.2, length: 0.5 });
  tone(step * 1.5, { type: 'sine', gain: 0.12, length: 0.55, delay: 0.07 });
  tone(step * 2, { type: 'sine', gain: 0.07, length: 0.6, delay: 0.14 });
}

export function playWrong() {
  tone(130, { type: 'sine', gain: 0.22, length: 0.28 });
  tone(98, { type: 'triangle', gain: 0.14, length: 0.32, delay: 0.03 });
}

export function playHint() {
  tone(880, { type: 'sine', gain: 0.1, length: 0.35 });
  tone(1174.66, { type: 'sine', gain: 0.08, length: 0.45, delay: 0.12 });
}

// The harbour bell: a struck fundamental with two inharmonic partials,
// tolled once per scene and seven times for the whole campaign.
export function playBell(tolls = 1) {
  for (let i = 0; i < tolls; i++) {
    const delay = i * 0.42;
    tone(392, { type: 'sine', gain: 0.24, length: 1.6, delay });
    tone(392 * 2.76, { type: 'sine', gain: 0.08, length: 0.9, delay });
    tone(392 * 5.4, { type: 'sine', gain: 0.035, length: 0.5, delay });
  }
}

export function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((note, i) =>
    tone(note, { type: 'triangle', gain: 0.18, length: 0.7, delay: i * 0.13 }),
  );
  playBell(3);
}

// A barely-there harbour pad for the evening scenes: two detuned triangles
// breathing through a slow filter. Started and stopped with the scene.
export function startPad() {
  if (muted || padNodes) return;
  const ctx = audio();
  if (!ctx) return;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 2.5);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  const oscs = [196, 246.94, 293.66].map((frequency) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = frequency;
    osc.connect(filter);
    osc.start();
    return osc;
  });
  filter.connect(gain).connect(ctx.destination);
  padNodes = { oscs, gain };
}

export function stopPad() {
  if (!padNodes || !context) return;
  const { oscs, gain } = padNodes;
  gain.gain.linearRampToValueAtTime(0, context.currentTime + 0.8);
  oscs.forEach((osc) => osc.stop(context.currentTime + 0.9));
  padNodes = null;
}

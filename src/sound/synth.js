import { audio } from "./audio.js";

const NOISE_SECONDS = 2;
let noiseBuffer = null;
// two seconds of white noise, made once, for every breathy sound (wind, sand, wings)
function noise() {
  if (noiseBuffer) return noiseBuffer;
  noiseBuffer = audio.context.createBuffer(1, audio.context.sampleRate * NOISE_SECONDS, audio.context.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
  return noiseBuffer;
}

// a gain that rises over attack and fades over decay, starting at when (seconds from now)
function envelope(level, attack, decay, when) {
  const gain = audio.context.createGain(), start = audio.context.currentTime + when;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  gain.connect(audio.master);
  return { gain, start, end: start + attack + decay };
}

// One note: a waveform at a frequency (gliding to glideTo if given), shaped by the envelope.
export function playTone({ frequency, type = "sine", level, attack = 0.005, decay = 0.4, when = 0, glideTo = null }) {
  const { gain, start, end } = envelope(level, attack, decay, when);
  const oscillator = audio.context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (glideTo) oscillator.frequency.exponentialRampToValueAtTime(glideTo, end);
  oscillator.connect(gain);
  oscillator.start(start);
  oscillator.stop(end + 0.05);
}

// A breath of filtered noise (a band of it, or below / above a frequency), the filter sweeping to sweepTo if given.
export function playNoise({ filter = "bandpass", frequency, q = 1, level, attack = 0.01, decay = 0.3, when = 0, sweepTo = null }) {
  const { gain, start, end } = envelope(level, attack, decay, when);
  const source = audio.context.createBufferSource();
  source.buffer = noise();
  source.loop = true;
  const shaping = audio.context.createBiquadFilter();
  shaping.type = filter;
  shaping.Q.value = q;
  shaping.frequency.setValueAtTime(frequency, start);
  if (sweepTo) shaping.frequency.exponentialRampToValueAtTime(sweepTo, end);
  source.connect(shaping).connect(gain);
  source.start(start, Math.random() * NOISE_SECONDS);
  source.stop(end + 0.05);
}

// A bell: a few inharmonic partials fading at their own pace, like glass struck.
export function playBell(frequency, level, decay = 1.2, when = 0) {
  const PARTIALS = [[1, 1], [2.76, 0.4], [5.4, 0.18], [8.93, 0.08]];
  for (const [ratio, share] of PARTIALS) playTone({ frequency: frequency * ratio, level: level * share, decay: decay / ratio ** 0.4, when });
}

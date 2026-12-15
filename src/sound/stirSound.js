import { SOUND } from "../config/sound.js";
import { audio, canPlay } from "./audio.js";
import { playBell } from "./synth.js";

const STIR = SOUND.stir;
const GLINT_HERTZ = [2600, 5200];
const GLINT_SECONDS = 0.25;
const rush = { filter: null, gain: null };

// a loop of airy noise, made the first time the cloud is stirred, silent until then
function buildRush() {
  const context = audio.context;
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  rush.filter = context.createBiquadFilter();
  rush.filter.type = "bandpass";
  rush.filter.Q.value = 0.8;
  rush.gain = context.createGain();
  rush.gain.gain.value = 0;
  source.connect(rush.filter).connect(rush.gain).connect(audio.master);
  source.start();
}

// The hand stirring the dust cloud: a soft rush of air rising in pitch and loudness with the hand's speed, and glints of grains.
export function stepStirSound(strength, deltaSeconds) {
  if (!canPlay()) return;
  if (!rush.gain) { if (strength <= 0) return; buildRush(); }
  const now = audio.context.currentTime;
  rush.gain.gain.setTargetAtTime(STIR.level * strength ** 1.5, now, STIR.followSeconds);
  rush.filter.frequency.setTargetAtTime(STIR.lowHertz + (STIR.highHertz - STIR.lowHertz) * strength, now, STIR.followSeconds);
  if (Math.random() < STIR.glintsPerSecond * strength * deltaSeconds) playBell(GLINT_HERTZ[0] + Math.random() * (GLINT_HERTZ[1] - GLINT_HERTZ[0]), STIR.glint * (0.5 + strength), GLINT_SECONDS);
}

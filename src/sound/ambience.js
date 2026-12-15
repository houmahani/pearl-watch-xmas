import { SOUND } from "../config/sound.js";
import { audio, whenAudioStarts } from "./audio.js";

const WIND_HERTZ = 380;
const SWAY_HERTZ = 0.07;    // how slowly the wind breathes
const ambience = { gain: null };
// the air in or out entirely (?sound)
export function setAmbienceOn(on) {
  if (ambience.gain) ambience.gain.gain.setTargetAtTime(on ? SOUND.levels.ambience : 0, audio.context.currentTime, 0.1);
}
// A soft winter air under everything: filtered noise breathing slowly, very quiet.
export function startAmbience() {
  whenAudioStarts(() => {
    const context = audio.context;
    const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = WIND_HERTZ;
    const gain = context.createGain();
    gain.gain.value = SOUND.levels.ambience;
    ambience.gain = gain;
    const sway = context.createOscillator(), swayDepth = context.createGain();
    sway.frequency.value = SWAY_HERTZ;
    swayDepth.gain.value = WIND_HERTZ * 0.5;
    sway.connect(swayDepth).connect(filter.frequency);
    source.connect(filter).connect(gain).connect(audio.master);
    source.start();
    sway.start();
  });
}

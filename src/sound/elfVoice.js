import { SOUND } from "../config/sound.js";
import { canPlay } from "./audio.js";
import { playNoise, playTone } from "./synth.js";

const SYLLABLES_PER_WORD = 1.5;
const GASP_GLIDE = 1.6;

// An elf's babble as it speaks: a few soft syllables in its own voice, one or two a word, never real words.
export function babble(personality, text) {
  const voice = SOUND.voices[personality];
  if (!voice || !canPlay()) return;
  const words = text.split(/\s+/).filter(Boolean).length;
  const syllables = Math.min(SOUND.maxSyllables, Math.max(2, Math.round(words * SYLLABLES_PER_WORD)));
  const shout = /!/.test(text) ? 1.15 : 1;
  for (let syllable = 0; syllable < syllables; syllable++) {
    const pitch = voice.pitch * shout * (1 + (Math.random() * 2 - 1) * voice.wander);
    const last = syllable === syllables - 1;
    playTone({ frequency: pitch, type: voice.type, level: SOUND.levels.voice, attack: 0.012, decay: voice.syllable * (last ? 1.6 : 0.9), when: syllable * voice.syllable, glideTo: pitch * (last ? voice.glide : 1) });
    playNoise({ filter: "highpass", frequency: 5000, level: SOUND.levels.voice * 0.15, decay: 0.015, when: syllable * voice.syllable });
  }
}

// A little "oh!" rising, in the elf's own voice.
export function gaspSound(personality, delaySeconds = 0) {
  const voice = SOUND.voices[personality];
  if (!voice || !canPlay()) return;
  playTone({ frequency: voice.pitch, type: voice.type, level: SOUND.levels.gasp, attack: 0.02, decay: 0.22, when: delaySeconds, glideTo: voice.pitch * GASP_GLIDE });
}

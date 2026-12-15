import { SOUND } from "../config/sound.js";
import { canPlay } from "./audio.js";
import { playNoise, playVoiced } from "./synth.js";

const SYLLABLES_PER_WORD = 1.5;
const GASP_GLIDE = 1.5;
const CONSONANT_CHANCE = 0.6;     // share of syllables that start with a soft "t", "k" or "b"
const CONSONANT_HERTZ = [2800, 4500];
const LAST_SYLLABLE_LENGTH = 1.8; // × a syllable: the end of a phrase lingers
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = ([low, high]) => low + Math.random() * (high - low);

// An elf's babble as it speaks: a toddler's syllables in its own voice, never real words; a question or a shout rises at the end.
export function babble(personality, text) {
  const voice = SOUND.voices[personality];
  if (!voice || !canPlay()) return;
  const words = text.split(/\s+/).filter(Boolean).length;
  const syllables = Math.min(SOUND.maxSyllables, Math.max(2, Math.round(words * SYLLABLES_PER_WORD)));
  const lift = /[!?]/.test(text) ? voice.glide * SOUND.voiceShout : voice.glide;
  let when = 0;
  for (let syllable = 0; syllable < syllables; syllable++) {
    const last = syllable === syllables - 1;
    const pitch = voice.pitch * (1 + (Math.random() * 2 - 1) * voice.wander);
    const length = voice.syllable * (last ? LAST_SYLLABLE_LENGTH : 0.8 + Math.random() * 0.4);
    if (Math.random() < CONSONANT_CHANCE) playNoise({ frequency: between(CONSONANT_HERTZ), q: 2, level: SOUND.levels.voice * 0.12, attack: 0.003, decay: 0.02, when });
    playVoiced({ frequency: pitch, glideTo: pitch * (last ? lift : 1), formants: SOUND.vowels[pick(voice.vowels)], level: SOUND.levels.voice, attack: 0.015, decay: length, when, vibratoHertz: voice.vibrato, tone: SOUND.voiceTone });
    when += length * 0.85;
  }
}

// A little "oh!" rising, in the elf's own voice.
export function gaspSound(personality, delaySeconds = 0) {
  const voice = SOUND.voices[personality];
  if (!voice || !canPlay()) return;
  playVoiced({ frequency: voice.pitch, glideTo: voice.pitch * GASP_GLIDE, formants: SOUND.vowels.o, level: SOUND.levels.gasp, attack: 0.02, decay: 0.28, when: delaySeconds, vibratoHertz: voice.vibrato, tone: SOUND.voiceTone });
}

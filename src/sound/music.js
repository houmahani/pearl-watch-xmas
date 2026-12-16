import { SOUND } from "../config/sound.js";
import { SILENT_NIGHT } from "../data/silentNight.js";
import { audio, whenAudioStarts } from "./audio.js";

const MUSIC = SOUND.music;
const MIDDLE_C = 261.63;
const LOOKAHEAD_SECONDS = 0.6;   // notes are booked this far ahead on the audio clock
const BOOK_EVERY_MS = 200;
const BASS_ATTACK_SECONDS = 0.05;
const MUSIC_BOX = [[1, 1], [2, 0.12], [3.01, 0.04]];   // a soft music box: a pure tone and two faint overtones
const hertzOf = (semitones) => MIDDLE_C * 2 ** ((semitones + MUSIC.transpose) / 12);
const state = { bus: null, nextNoteAt: 0, noteIndex: 0, beat: 0 };

// Soft music under everything: "Silent Night" on a music box with a quiet pad, a rest, and again.
export function startMusic() {
  whenAudioStarts(() => {
    state.bus = audio.context.createGain();
    state.bus.gain.value = 1;
    const soften = audio.context.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = MUSIC.softenAbove;
    state.bus.connect(soften).connect(audio.master);
    state.nextNoteAt = audio.context.currentTime + 1;
    setInterval(bookNotes, BOOK_EVERY_MS);
  });
}

// lower the music (a magpie is here) or bring it back
export function duckMusic(ducked) {
  if (!state.bus) return;
  state.bus.gain.setTargetAtTime(ducked ? MUSIC.duck : 1, audio.context.currentTime, MUSIC.duckSeconds / 3);
}

// the music in or out entirely (?sound, to hear the other sounds alone)
export function setMusicOn(on) {
  if (state.bus) state.bus.gain.setTargetAtTime(on ? 1 : 0, audio.context.currentTime, MUSIC.duckSeconds / 3);
}

function bookNotes() {
  const beatSeconds = 60 / MUSIC.beatsPerMinute;
  while (state.nextNoteAt < audio.context.currentTime + LOOKAHEAD_SECONDS) {
    const [semitones, beats] = SILENT_NIGHT.melody[state.noteIndex];
    playChordsUnder(state.beat, beats, state.nextNoteAt, beatSeconds);
    playMusicBox(hertzOf(semitones) * MUSIC.octave, state.nextNoteAt, beats * beatSeconds);
    state.nextNoteAt += beats * beatSeconds;
    state.beat += beats;
    state.noteIndex += 1;
    if (state.noteIndex === SILENT_NIGHT.melody.length) { state.noteIndex = 0; state.beat = 0; state.nextNoteAt += MUSIC.restSeconds; }
  }
}

// a chord on every bar this note covers (a long held note spans two bars: both get theirs)
function playChordsUnder(fromBeat, beats, start, beatSeconds) {
  const barBeats = SILENT_NIGHT.beatsPerBar;
  for (let bar = Math.ceil(fromBeat / barBeats); bar * barBeats < fromBeat + beats; bar++) {
    playChord(SILENT_NIGHT.chords[bar], start + (bar * barBeats - fromBeat) * beatSeconds, beatSeconds * barBeats);
  }
}

function playMusicBox(frequency, start, length) {
  for (const [ratio, share] of MUSIC_BOX) voice(frequency * ratio, "sine", SOUND.levels.music * share, start, 0.012, Math.min(MUSIC.ringSeconds, length * 1.2) / ratio ** 0.5);
}

function playChord(name, start, length) {
  const [root] = SILENT_NIGHT.chordNotes[name];
  voice(hertzOf(root + MUSIC.bassLift), "sine", SOUND.levels.bass, start, BASS_ATTACK_SECONDS, length * 0.85);   // a soft round bass under the bar
  for (const semitones of SILENT_NIGHT.chordNotes[name]) voice(hertzOf(semitones + MUSIC.padLift), "triangle", SOUND.levels.pad, start, length * MUSIC.padSwell, length * 0.9);   // lifted out of the bass, a quick soft swell
}

function voice(frequency, type, level, start, attack, decay) {
  const gain = audio.context.createGain(), oscillator = audio.context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  oscillator.connect(gain).connect(state.bus);
  oscillator.start(start);
  oscillator.stop(start + attack + decay + 0.05);
}

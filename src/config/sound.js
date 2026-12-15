// The sound (src/sound/): every sound is made live with Web Audio, nothing loaded. Delicate and glassy: pearls of glass, wings, sand, wind, ice.
// volume: the whole mix; each sound's own level in levels; notes: the save chime climbs this scale as the streak grows (Hz, a major pentatonic)
export const SOUND = {
  volume: 0.6,
  levels: {
    splat: 0.5,
    magpieCall: 0.16, flutter: 0.22, chime: 0.2, stolen: 0.18, pearlLands: 0.14, grains: 0.07, ice: 0.2, creak: 0.06,
    whoosh: 0.12, pop: 0.16, wind: 0.12, bell: 0.16, cheer: 0.1, collapse: 0.3, musicBox: 0.14, ambience: 0.035, tick: 0.12, wish: 0.18,
    voice: 0.05, gasp: 0.06, music: 0.07, pad: 0.025, suspense: 0.07,
  },
  notes: [784, 880, 988, 1175, 1319, 1568, 1760, 1976, 2349, 2637],
  // each elf's little voice (sound/elfVoice.js): its pitch (Hz), seconds per syllable, how its syllables glide (× pitch at the end), how much each syllable wanders (share of pitch), its waveform
  voices: {
    eager: { pitch: 880, syllable: 0.065, glide: 1.25, wander: 0.18, type: "triangle" },
    sleepy: { pitch: 440, syllable: 0.12, glide: 0.8, wander: 0.08, type: "sine" },
    perfectionist: { pitch: 660, syllable: 0.075, glide: 1, wander: 0.05, type: "sine" },
    clumsy: { pitch: 560, syllable: 0.09, glide: 1.1, wander: 0.3, type: "triangle" },
  },
  maxSyllables: 7,
  // the music (sound/music.js): beats a minute, the music box an octave up, the pad's level, rest between two playings (seconds), how far it dips under a magpie (× level) and how fast (seconds)
  music: { beatsPerMinute: 66, octave: 2, restSeconds: 9, duck: 0.25, duckSeconds: 0.6 },
  // the suspense under a magpie (sound/suspense.js): seconds between two pulses while it comes, while it eyes its pearl; the low pulse and the high trembling pair (Hz)
  suspense: { pulseSeconds: 0.62, eyePulseSeconds: 0.38, low: 98, high: [1245, 1319] },
  grainsEvery: 0.07,       // seconds: at most one sand sound this often
  muteKey: "m",
};

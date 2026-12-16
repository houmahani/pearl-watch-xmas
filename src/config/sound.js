// The sound (src/sound/): every sound is made live with Web Audio, nothing loaded. Delicate and glassy: pearls of glass, wings, sand, wind, ice.
// volume: the whole mix; each sound's own level in levels; notes: the save chime climbs this scale as the streak grows (Hz, a major pentatonic)
export const SOUND = {
  volume: 0.6,
  levels: {
    splat: 0.5,
    magpieCall: 0.16, flutter: 0.22, chime: 0.2, stolen: 0.18, pearlLands: 0.14, grains: 0.05, ice: 0.2, creak: 0.06,
    whoosh: 0.12, pop: 0.16, wind: 0.12, bell: 0.16, cheer: 0.1, collapse: 0.3, musicBox: 0.14, ambience: 0.035, tick: 0.12, wish: 0.18,
    voice: 0.4, gasp: 0.35, music: 0.03, pad: 0.012, bass: 0.01, suspense: 0.07,
  },
  notes: [784, 880, 988, 1175, 1319, 1568, 1760, 1976, 2349, 2637],
  // each elf's little voice, a toddler's babble (sound/elfVoice.js): its pitch (Hz), seconds per syllable, how its last syllable glides (× pitch),
  // how much each syllable wanders (share of pitch), the vowels it likes, its vibrato (Hz)
  voices: {
    eager: { pitch: 880, syllable: 0.075, glide: 1.3, wander: 0.15, vowels: ["a", "i", "e"], vibrato: 8 },
    sleepy: { pitch: 620, syllable: 0.12, glide: 0.85, wander: 0.06, vowels: ["o", "u", "a"], vibrato: 5 },
    perfectionist: { pitch: 760, syllable: 0.085, glide: 1.05, wander: 0.05, vowels: ["e", "i", "o"], vibrato: 6 },
    clumsy: { pitch: 700, syllable: 0.09, glide: 1.2, wander: 0.22, vowels: ["a", "o", "u"], vibrato: 7 },
  },
  // the vowels' two resonances (Hz), a tiny creature's: well above a child's
  vowels: { a: [1400, 2200], e: [900, 3000], i: [700, 3400], o: [900, 1500], u: [700, 1500] },
  voiceTone: "triangle",   // the voice's raw tone: triangle is soft and round (sawtooth buzzes)
  voiceShout: 1.2,         // a question or a shout rises this much more at its end
  maxSyllables: 5,
  // the music (sound/music.js): beats a minute, octave (1 = as written, 2 = an octave up: a music box's register), padLift: semitones the chords are lifted, padSwell: share of a bar they take to swell in, bassLift: semitones the bass (each chord's root, low and round) is lifted, transpose: semitones up, melody and chords together (7 = a fifth), rest between two playings (seconds), how far it dips under a magpie (× level) and how fast (seconds),
  // softenAbove: everything above this (Hz) is muffled, so it stays soft in the background; ringSeconds: how long a music-box note rings (short, so the notes never blur into a drone)
  music: { beatsPerMinute: 108, octave: 2, padLift: 12, padSwell: 0.15, bassLift: 0, transpose: 0, restSeconds: 20, duck: 0.25, duckSeconds: 0.6, softenAbove: 3200, ringSeconds: 0.8 },
  // the suspense under a magpie (sound/suspense.js), beating with the tree's heartbeat: the low pulse and the high trembling pair (Hz), the second beat of each heartbeat (seconds after, how loud);
  // boardSeconds: between two beats on the sound board
  suspense: { low: 98, high: [1245, 1319], dubAfterSeconds: 0.17, dubLevel: 0.6, boardSeconds: 0.62 },
  // the hand stirring the dust cloud (sound/stirSound.js): an airy rush that rises with the hand's speed, and glints of grains;
  // level at full speed, the rush's band low → high (Hz), glints a second at full speed, their level, how quickly it follows the hand (seconds)
  stir: { level: 0.14, lowHertz: 450, highHertz: 2200, glintsPerSecond: 9, glint: 0.035, followSeconds: 0.08 },
  grainsEvery: 0.35,       // seconds: at most one sand sound this often
  muteKey: "m",
};

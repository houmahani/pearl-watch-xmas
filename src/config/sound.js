// The sound (src/sound/): every sound is made live with Web Audio, nothing loaded. Delicate and glassy: pearls of glass, wings, sand, wind, ice.
// volume: the whole mix; each sound's own level in levels; notes: the save chime climbs this scale as the streak grows (Hz, a major pentatonic)
export const SOUND = {
  volume: 0.6,
  levels: {
    splat: 0.5,
    magpieCall: 0.16, flutter: 0.22, chime: 0.2, stolen: 0.18, pearlLands: 0.14, grains: 0.07, ice: 0.2, creak: 0.06,
    whoosh: 0.12, pop: 0.16, wind: 0.12, bell: 0.16, cheer: 0.1, collapse: 0.3, musicBox: 0.14, ambience: 0.035, tick: 0.12, wish: 0.18,
  },
  notes: [784, 880, 988, 1175, 1319, 1568, 1760, 1976, 2349, 2637],
  grainsEvery: 0.07,       // seconds: at most one sand sound this often
  muteKey: "m",
};

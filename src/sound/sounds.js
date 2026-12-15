import { SOUND } from "../config/sound.js";
import { canPlay } from "./audio.js";
import { playBell, playNoise, playTone } from "./synth.js";

const level = SOUND.levels;
let lastGrains = -Infinity;
const now = () => performance.now() / 1000;

// Every sound of the game, by name. Each does nothing until the sound has started.
const SOUNDS = {
  // the magpie's dry chatter: a few quick rasps
  magpieCall: () => { for (let rasp = 0; rasp < 5; rasp++) playNoise({ frequency: 2600 + Math.random() * 600, q: 6, level: level.magpieCall, attack: 0.004, decay: 0.05, when: rasp * 0.075 }); },
  // wings beating away
  flutter: () => { for (let beat = 0; beat < 7; beat++) playNoise({ filter: "lowpass", frequency: 1800, level: level.flutter * (1 - beat / 8), attack: 0.005, decay: 0.045, when: beat * 0.045 }); },
  // a save: a glass note, higher with every save in the streak
  chime: (streak = 0) => { const note = SOUND.notes[Math.min(streak, SOUND.notes.length - 1)]; playBell(note, level.chime, 1.1); playBell(note * 1.5, level.chime * 0.35, 0.8, 0.07); },
  // a pearl taken: two glass notes falling
  stolen: () => { playBell(988, level.stolen, 0.9); playBell(740, level.stolen, 1.2, 0.16); },
  // a pearl landing in the snow: a small muffled tink
  pearlLands: () => { playBell(2200 + Math.random() * 400, level.pearlLands, 0.25); playNoise({ filter: "lowpass", frequency: 900, level: level.pearlLands * 0.5, decay: 0.08 }); },
  // grains knocked loose: a few soft muffled taps, like sand pattering on snow, more for a bigger knock
  grains: (size = 1) => {
    if (now() - lastGrains < SOUND.grainsEvery) return;
    lastGrains = now();
    const taps = 3 + Math.min(4, Math.round(size));
    for (let tap = 0; tap < taps; tap++) playNoise({ filter: "lowpass", frequency: 900 + Math.random() * 700, q: 0.7, level: level.grains * (0.5 + Math.random() * 0.5), attack: 0.004, decay: 0.05, when: Math.random() * 0.25 });
  },
  // ice breaking: bright scattered glass
  ice: () => { for (let shard = 0; shard < 6; shard++) playBell(2400 + Math.random() * 2600, level.ice * (0.6 + Math.random() * 0.4), 0.3, shard * 0.02 + Math.random() * 0.03); playNoise({ filter: "highpass", frequency: 4000, level: level.ice * 0.6, decay: 0.15 }); },
  // an icicle growing: a faint glassy creak
  creak: () => playTone({ frequency: 1300, type: "triangle", level: level.creak, attack: 0.4, decay: 1.2, glideTo: 1700 }),
  // something flying in: a rising breath
  whoosh: () => playNoise({ frequency: 600, q: 1.5, level: level.whoosh, attack: 0.6, decay: 0.5, sweepTo: 2400 }),
  // a burst in the air: a soft pop and sparkles
  pop: () => { playNoise({ filter: "lowpass", frequency: 1200, level: level.pop, decay: 0.12 }); for (let spark = 0; spark < 5; spark++) playBell(1800 + Math.random() * 2000, level.pop * 0.3, 0.4, 0.05 + spark * 0.04); },
  // a gust of wind, rising and falling over its length
  wind: (seconds = 2) => playNoise({ filter: "bandpass", frequency: 300, q: 0.7, level: level.wind, attack: seconds * 0.4, decay: seconds * 0.6, sweepTo: 900 }),
  // a new night: a low bell and its fifth
  bell: () => { playBell(392, level.bell, 2.4); playBell(587, level.bell * 0.6, 2, 0.25); },
  // a snowball on the glass: a soft heavy thud and a crunch of snow
  splat: () => { playTone({ frequency: 90, type: "sine", level: level.splat, decay: 0.25, glideTo: 45 }); playNoise({ filter: "lowpass", frequency: 1600, level: level.splat * 0.8, attack: 0.003, decay: 0.3, sweepTo: 400 }); playNoise({ filter: "highpass", frequency: 3000, level: level.splat * 0.3, decay: 0.2 }); },
  // the elves cheering: a quick rising sparkle
  cheer: () => { [1319, 1568, 1976, 2637].forEach((note, step) => playTone({ frequency: note, type: "triangle", level: level.cheer, decay: 0.18, when: step * 0.06 })); },
  // the clock before midnight: a soft wooden tick, louder for the last seconds
  tick: (last = false) => { playTone({ frequency: last ? 1760 : 1320, type: "triangle", level: level.tick * (last ? 1.8 : 1), attack: 0.002, decay: 0.06 }); playNoise({ frequency: 3000, q: 4, level: level.tick * 0.5, decay: 0.03 }); },
  // a wish: a shimmering run of glass notes climbing
  wish: () => [1047, 1319, 1568, 2093, 2637, 3136].forEach((note, step) => playBell(note, level.wish, 1.6, step * 0.07)),
  // the tree falling: a long low rush of sand
  collapse: () => { playNoise({ filter: "lowpass", frequency: 500, level: level.collapse, attack: 0.3, decay: 3.5, sweepTo: 120 }); playBell(196, level.collapse * 0.4, 3); },
  // the end of a night, or the game won: a short music-box phrase
  musicBox: (phrase = [1047, 1319, 1568, 2093]) => phrase.forEach((note, step) => playBell(note, level.musicBox, 1.4, step * 0.22)),
};

export const SOUND_NAMES = Object.keys(SOUNDS);
export function playSound(name, ...details) {
  if (!canPlay()) return;
  SOUNDS[name]?.(...details);
}



// weights: how much each feeling about a gap counts when choosing one (crew/chooseGap.js):
// size of the hole, height on the tree, length of the trip, others working there, the visitor's hand, closeness to the last job
export const PERSONALITIES = {
  eager:         { weights: { size: 1.5, height: 0.3, distance: -0.6, crowd: -0.5, danger: -0.1, continuity: 0.3 }, speed: 1.25, slides: true,  paintBoost: 1,   tripChance: 0,    idles: { juggle: 3, toss: 3, stretch: 2, chat: 2, lap: 3 } },
  sleepy:        { weights: { size: 0.4, height: -1.2, distance: -1.5, crowd: -0.8, danger: -1.0, continuity: 0.8 }, speed: 0.8,  slides: false, paintBoost: 1,   tripChance: 0,    idles: { perch: 1 } },
  perfectionist: { weights: { size: 0.6, height: 1.2, distance: -0.4, crowd: -0.6, danger: -0.4, continuity: 1.2 }, speed: 1.0,  slides: false, paintBoost: 1.8, tripChance: 0,    idles: { admire: 4, toss: 3, chat: 2, sit: 1 }, admires: true },
  clumsy:        { weights: { size: 0.8, height: 0.2, distance: -0.8, crowd: 0.4, danger: -0.8, continuity: 0.2 }, speed: 1.05, slides: false, paintBoost: 1,   tripChance: 0.3,  idles: { sit: 3, nap: 3, stretch: 2, yawn: 2, lap: 2 } },
};
export const CORE_PERSONALITIES = ["eager", "sleepy", "perfectionist", "clumsy"];
export const HELPER_PERSONALITIES = ["eager", "perfectionist", "clumsy"];

export const traitsOf = (elf) => PERSONALITIES[elf.personality];

// weights: how much each feeling about a gap counts when choosing one (crew/chooseGap.js):
// reaction: seconds before it gets up when the tree is hit (the eager one first)
// helpful: the chance it answers another elf's request (hold my ladder)
// guard: how keen it is to stand guard where the visitor keeps breaking the tree
// asks: the chance it asks the others for help (hold my ladder, bring me sand)
// size of the hole, height on the tree, length of the trip, others working there, the visitor's hand, closeness to the last job, a ladder already standing there
export const PERSONALITIES = {
  eager:         { reaction: 0, helpful: 0.9, guard: 0.7, asks: 0.9, weights: { size: 1.5, height: 0.3, distance: -0.6, crowd: -0.5, danger: -0.1, continuity: 0.3, ladder: 0.3 }, speed: 1.25, slides: true,  paintBoost: 1,   tripChance: 0,    idles: { juggle: 3, toss: 3, stretch: 2, chat: 2, lap: 3 } },
  sleepy:        { reaction: 1.5, helpful: 0.25, guard: 0.1, asks: 1, weights: { size: 0.4, height: -1.2, distance: -1.5, crowd: -0.8, danger: -1.0, continuity: 0.8, ladder: 0.9 }, speed: 0.8,  slides: false, paintBoost: 1,   tripChance: 0,    idles: { sit: 3, nap: 2, yawn: 2 } },
  perfectionist: { reaction: 0.4, helpful: 0.5, guard: 0.9, asks: 0.7, weights: { size: 0.6, height: 1.2, distance: -0.4, crowd: -0.6, danger: -0.4, continuity: 1.2, ladder: 0.3 }, speed: 1.0,  slides: false, paintBoost: 1.8, tripChance: 0,    idles: { admire: 4, toss: 3, chat: 2, sit: 1 }, admires: true },
  clumsy:        { reaction: 0.7, helpful: 0.85, guard: 0.4, asks: 1, weights: { size: 0.8, height: 0.2, distance: -0.8, crowd: 0.4, danger: -0.8, continuity: 0.2, ladder: 0.5 }, speed: 1.05, slides: false, paintBoost: 1,   tripChance: 0.3,  idles: { sit: 3, nap: 3, stretch: 2, yawn: 2, lap: 2 } },
  // the extras the crew calls in: no character of their own (plain look, no quirks), so the four stay the ones we know
  helper:        { reaction: 0.5, helpful: 0.7, guard: 0, asks: 0.5, weights: { size: 0.8, height: 0.2, distance: -0.8, crowd: -0.5, danger: -0.5, continuity: 0.5, ladder: 0.5 }, speed: 1, slides: false, paintBoost: 1, tripChance: 0, idles: { sit: 1 } },
};
export const CORE_PERSONALITIES = ["eager", "sleepy", "perfectionist", "clumsy"];
export const HELPER_PERSONALITY = "helper";

// Each elf's own living copy of its personality, which drifts with what happens to it (crew/learning/).
export function livingCopyOf(personalityName) {
  const base = PERSONALITIES[personalityName];
  return { ...base, weights: { ...base.weights } };
}
export const traitsOf = (elf) => (elf.traits ??= livingCopyOf(elf.personality));



export const PERSONALITIES = {
  eager:         { speed: 1.25, slides: true,  paintBoost: 1,   tripChance: 0,    idles: { juggle: 3, toss: 3, stretch: 2, chat: 2, lap: 3 } },
  sleepy:        { speed: 0.8,  slides: false, paintBoost: 1,   tripChance: 0,    idles: { perch: 1 } },
  perfectionist: { speed: 1.0,  slides: false, paintBoost: 1.8, tripChance: 0,    idles: { admire: 4, toss: 3, chat: 2, sit: 1 }, admires: true },
  clumsy:        { speed: 1.05, slides: false, paintBoost: 1,   tripChance: 0.3,  idles: { sit: 3, nap: 3, stretch: 2, yawn: 2, lap: 2 } },
};
export const CORE_PERSONALITIES = ["eager", "sleepy", "perfectionist", "clumsy"];
export const HELPER_PERSONALITIES = ["eager", "perfectionist", "clumsy"];

export const traitsOf = (elf) => PERSONALITIES[elf.personality];

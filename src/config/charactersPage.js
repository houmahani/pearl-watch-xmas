// The characters page: sizes and timings.
export const CHARACTERS_PAGE = {
  poseSeconds: 2.6,         // each signature pose plays this long
  cardSize: { width: 280, height: 270 },
  cardElfScale: 3.2,
  lineupHeight: 220,
  lineupElfScale: 2.6,      // ELF.scale on the page, the elves' own size variation on top
  sheetSize: { width: 130, height: 190 },
  sheetElfScale: 1.6,
  gaspEverySeconds: 2.4,    // the gasp pose startles this often
  ladderHeight: 48,         // elf units, for the climbing poses
  traitRanges: { reaction: [0, 2], helpful: [0, 1], guard: [0, 1], speed: [0.6, 1.4], tripChance: [0, 1], paintBoost: [0.5, 2] },
  weightRange: 1.6,         // weights run from -this to +this
};

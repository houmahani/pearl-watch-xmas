// The characters page: sizes and timings.
export const CHARACTERS_PAGE = {
  poseSeconds: 2.6,         // each signature pose plays this long
  cardSize: { width: 280, height: 230 },
  cardElfScale: 3.2,
  lineupHeight: 200,
  lineupElfScale: 2.6,      // ELF.scale on the page, the elves' own size variation on top
  sheetSize: { width: 130, height: 170 },
  sheetElfScale: 1.6,
  startleSeconds: 1.4,      // how long the gasp lasts
  ladderHeight: 70,         // elf units, for the climbing poses
  traitRanges: { reaction: [0, 2], helpful: [0, 1], guard: [0, 1], speed: [0.6, 1.4], tripChance: [0, 1], paintBoost: [0.5, 2] },
  weightRange: 1.6,         // weights run from -this to +this
};

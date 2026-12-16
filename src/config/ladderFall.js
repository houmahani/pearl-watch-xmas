// Ladders that fall (crew/toppleLadder.js): a gust, or a magpie diving close, can knock down the ladder of an elf up it, unless another elf holds it.
// gustChance: per gust, for each unheld ladder; minClimb: elf units up before it can fall; magpieReach: px round a diving magpie; fallSeconds: the ladder's fall
export const LADDER_FALL = {
  gustChance: 0.45,
  stormChance: 1,       // a storm knocks every unheld ladder over
  minClimb: 22,
  magpieReach: 80,
  fallSeconds: 0.7,
  lingerSeconds: 1.6,   // the fallen ladder stays on the snow this long, then fades
};

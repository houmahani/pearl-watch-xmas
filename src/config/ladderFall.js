// Ladders that fall (crew/toppleLadder.js): a gust, or a magpie diving close, can knock down the ladder of an elf up it, unless another elf holds it.
// gustChance: per gust, for each unheld ladder; minClimb: elf units up before it can fall; magpieReach: px round a diving magpie; fallSeconds: the ladder's fall
export const LADDER_FALL = {
  gustChance: 0.45,
  stormChance: 1,       // a storm knocks every unheld ladder over
  // in a storm (weather/stormLadders.js): holdWithin s, with nobody coming, before it goes over; askAgain s between two calls; lowRung: elf units a climber waits at until held;
  // holderRun: × its walk to the ladder; sway / heldSway: radians it leans, alone or held; swayRate: rad/s
  storm: { holdWithin: 4, askAgain: 1.5, lowRung: 12, holderRun: 2.2, sway: 0.09, heldSway: 0.02, swayRate: 6, sayingSeconds: 2.2 },
  minClimb: 22,
  magpieReach: 80,
  fallSeconds: 0.7,
  lingerSeconds: 1.6,   // the fallen ladder stays on the snow this long, then fades
};

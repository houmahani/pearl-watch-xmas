// The director (game/director.js): an unseen agent that paces the threats. Pressure grows each night (perNight) and through each night (1 more every rampSeconds),
// pushes harder while the visitor saves everything (streakPush per save in a row), and gives a breather when the tree is low.
// Per threat: every [at pressure 0, at 1, at 2] seconds between two (a straight line between; past 2 it keeps shrinking); max: at once, the same way.
export const DIRECTOR = {
  calmSpread: 4,   // seconds over which threats come back after a breather (calmDirector), not all at once
  rampSeconds: 60,
  perNight: 0.2,
  calmNight: 0,             // a calm night is paced like the first
  streakPush: 0.04,
  teachAt: 1.5,             // seconds into a night when its new threat comes, alone, slowly
  teachCalm: 4,             // seconds of calm after it
  breatherBelow: 0.66,      // the tree below this: no new threat for breatherSeconds
  breatherSeconds: 5,
  magpiesAtOnce: [3],   // never more magpies in the air than this, the midnight rush too: more than one hand can cover, so the elves' help counts
  magpiesPerStart: { magpiePair: 2, magpieFeint: 2, magpieSwarm: 2 },
  bondingSlowdown: 5,     // on a bonding night (the first ones) the threats come this many times less often
  kinds: {
    magpie: { every: [5, 3.5, 2.5], max: [1, 2, 2] },
    magpiePair: { every: [14, 8, 5], max: [1, 1, 1], from: 30 },   // from: not before this many seconds into the night (the beat shows them first)
    magpieFast: { every: [6, 4, 2.6], max: [1, 1, 2] },
    magpieBig: { every: [9, 6, 4], max: [1, 1, 2] },
    magpieHidden: { every: [6, 4, 2.6], max: [1, 2, 2] },
    magpieFeint: { every: [8, 6, 4], max: [1, 1, 2] },
    magpieSwarm: { every: [16, 12, 8], max: [1, 1, 1] },
    magpieKing: { every: [14, 10, 7], max: [1, 1, 1] },
    meteorShower: { every: [22, 16, 12], max: [1, 1, 1] },
    icicle: { every: [10, 7, 5], max: [1, 1, 2] },
    flock: { every: [14, 9, 5], max: [1, 1, 1] },
    gust: { every: [22, 14, 8], max: [1, 1, 1] },
    storm: { every: [40, 26, 16], max: [1, 1, 1] },
  },
};

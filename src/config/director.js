// The director (game/director.js): an unseen agent that paces the threats. The pressure is the share of the night gone (0 at the start, 1 at midnight):
// the magpies come more often, more at once and faster as midnight comes; a breather when the tree is low.
// Per threat: every [at the start, …, at midnight] seconds between two (a straight line from the first to the last); max: at once, the same way; from: not before this share of the night.
export const DIRECTOR = {
  calmSpread: 4,   // seconds over which threats come back after a breather (calmDirector), not all at once
  teachAt: 1.5,             // seconds into a night when its new threat comes, alone, slowly (and never before the elves' briefing is over, game/briefTheCrew.js)
  teachCalm: 4,             // seconds of calm after it
  breatherBelow: 0.66,      // the tree below this: no new threat for breatherSeconds
  breatherSeconds: 5,
  magpiesAtOnce: [3],   // never more magpies in the air than this, even at midnight
  // mercy: with few pearls left to save (not stolen yet), at most closeTo above GAME.starNeeds, only single magpies and slower × slower;
  // leaveLast: with no pearl to spare, no new magpie comes and those about fly off (off: the visitor who never taps must be able to lose)
  mercy: { closeTo: 0, slower: 1.4, leaveLast: false },
  magpiesPerStart: { magpiePair: 2, magpieFeint: 2, magpieSwarm: 2 },
  bondingSlowdown: 5,     // on a bonding night (the first ones) the threats come this many times less often
  kinds: {
    magpie: { every: [7, 3.2], max: [1, 2] },
    magpiePair: { every: [18, 11], max: [1, 1], from: 0.35 },    // a pincer: two at once from both sides, more than one hand can cover
    magpieFast: { every: [6, 4, 2.6], max: [1, 1, 2] },
    magpieBig: { every: [9, 6, 4], max: [1, 1, 2] },
    magpieHidden: { every: [6, 4, 2.6], max: [1, 2, 2] },
    magpieFeint: { every: [24, 15], max: [1, 1], from: 0.65 },   // a decoy chatters on one side to draw the tap while a silent one slips in on the other
    magpieSwarm: { every: [16, 12, 8], max: [1, 1, 1] },
    magpieKing: { every: [14, 10, 7], max: [1, 1, 1] },
    meteorShower: { every: [22, 16, 12], max: [1, 1, 1] },
    icicle: { every: [10, 7, 5], max: [1, 1, 2] },
    flock: { every: [14, 9, 5], max: [1, 1, 1] },
    gust: { every: [22, 14, 8], max: [1, 1, 1] },
    storm: { every: [40, 26, 16], max: [1, 1, 1] },
  },
};

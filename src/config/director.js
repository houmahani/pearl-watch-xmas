// The director (game/director.js): an unseen agent that paces the threats. Pressure grows each night (perNight) and through each night (1 more every rampSeconds),
// pushes harder while the visitor saves everything (streakPush per save in a row), and gives a breather when the tree is low.
// Per threat: every [at pressure 0, at 1, at 2] seconds between two (a straight line between; past 2 it keeps shrinking); max: at once, the same way.
export const DIRECTOR = {
  rampSeconds: 40,
  perNight: 0.45,
  streakPush: 0.04,
  teachAt: 1.5,             // seconds into a night when its new threat comes, alone, slowly
  teachCalm: 4,             // seconds of calm after it
  breatherBelow: 0.66,      // the tree below this: no new threat for breatherSeconds
  breatherSeconds: 5,
  kinds: {
    magpie: { every: [4, 2.2, 1.1], max: [1, 3, 6] },
    magpiePair: { every: [6, 4, 2.5], max: [1, 1, 2] },
    icicle: { every: [9, 6, 3.5], max: [1, 2, 3] },
    flock: { every: [14, 9, 5], max: [1, 1, 1] },
    gust: { every: [22, 14, 8], max: [1, 1, 1] },
    storm: { every: [40, 26, 16], max: [1, 1, 1] },
  },
};

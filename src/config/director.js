// The director (game/director.js): an unseen agent that paces the threats. Pressure grows with the time held (1 at rampSeconds, and on past it, without end);
// it pushes harder while the visitor saves everything (streakPush per save in a row) and gives a breather when the tree is low.
// Per threat: every [at pressure 0, at 1, at 2] seconds between two (between those, a straight line; past 2, it keeps shrinking towards the last); max: at once, the same way.
export const DIRECTOR = {
  rampSeconds: 90,
  streakPush: 0.04,
  teachAt: 4,               // seconds into the run when tonight's new threat comes, alone, slowly
  teachCalm: 7,             // seconds of calm after it
  breatherBelow: 0.66,      // the tree below this: no new threat for breatherSeconds
  breatherSeconds: 5,
  kinds: {
    magpie: { every: [7, 3.5, 1.4], max: [1, 2, 5] },
    flock: { every: [45, 24, 12], max: [1, 1, 1] },
    gust: { every: [55, 30, 14], max: [1, 1, 1] },
  },
};

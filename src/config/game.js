// The game (src/game/): keep the tree standing as long as you can; the threats grow as the night goes on.
// fallBelow / warnBelow: share of the tree standing below which it falls / the gauge warns; healthFollow: per second, how fast the gauge follows the tree;
// collapseSeconds: how long the fall lasts before the card; collapseKnocks: knocks spread over the tree as it falls
export const GAME = {
  fallBelow: 0.55,
  warnBelow: 0.7,
  healthFollow: 2.5,
  collapseSeconds: 4.5,
  collapseKnocks: 220,
  nightSeconds: 150,        // a night, arrival to midnight: hold until then and the night is won
  winCardAfter: 5,          // seconds of the star shining before the card
  firstDecember: 17,        // the date of the first chapter (night 1)
  bestKey: "xmasxp-best",   // where the best time is kept, per chapter
};

// The game (src/game/): hold the tree from the 17th to Christmas Eve, eight short nights in a row; it gets harder every night.
// fallBelow / warnBelow: share of the tree standing below which it falls / the gauge warns; healthFollow: per second, how fast the gauge follows the tree;
// collapseSeconds: how long the fall lasts before the card; collapseKnocks: knocks spread over the tree as it falls
export const GAME = {
  fallBelow: 0.55,
  warnBelow: 0.7,
  healthFollow: 2.5,
  collapseSeconds: 4.5,
  collapseKnocks: 220,
  nightSeconds: 40,          // one night, dusk to midnight
  firstDusk: 0,              // the evening's progress at the start of the first night (0 = afternoon)
  dusk: 0,                   // and of every later night (0: each day starts again in the afternoon)
  bannerSeconds: 2.6,        // the new night's name over the scene
  winCardAfter: 5,           // seconds of the star shining before the card
  bestKey: "xmasxp-best-night",
};

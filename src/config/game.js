// The game (src/game/): one night, Christmas Eve, from the late afternoon to midnight; it gets harder through the night.
// fallBelow / warnBelow: share of the tree standing below which it falls / the gauge warns; healthFollow: per second, how fast the gauge follows the tree;
// collapseSeconds: how long the fall lasts before the card; collapseKnocks: knocks spread over the tree as it falls
export const GAME = {
  fallBelow: 0.55,
  warnBelow: 0.7,
  healthFollow: 2.5,
  collapseSeconds: 4.5,
  collapseKnocks: 220,
  nightSeconds: 60,          // the night, from the late afternoon to midnight
  firstDusk: 0,              // the evening's progress at the start of the first night (0 = afternoon)
  dusk: 0,                   // and of every later night (0: each day starts again in the afternoon)
  bannerSeconds: 2.6,        // the new night's name over the scene
  starNeeds: 3,              // pearls on the tree at midnight for the star to go up: fewer and the night is lost, no star, no northern lights
  winCardAfter: 5,           // seconds of grief before the card, when the night is lost
  midnightAfterLanding: 1.5, // seconds after the rebuilt tree lands before midnight strikes
  // the night won (game/celebrateTheNight.js): seconds at most for everyone to come down, of northern lights before they greet us, each greeting pose, between two elves, of greeting before the card
  // burstSeconds: seconds of the cloud swirling before they greet us (it flies home only when the visitor plays again)
  celebration: { downSeconds: 2, lightsSeconds: 2, burstSeconds: 3, greetPoseSeconds: 1.6, greetStagger: 0.3, greetSeconds: 2.5 },
  // the elves' briefing as the night begins (game/briefTheCrew.js, words in data/briefing.js): seconds before the first speaks, between two, how long each faces us and its bubble stays
  briefing: { firstAfter: 0.6, betweenSeconds: 2.2, holdSeconds: 2.4 },
  renew: { dawnSeconds: 2 },   // Play again: once the tree is rebuilt at night, how long the night takes to turn back into the afternoon
  bestKey: "xmasxp-best-night",
};

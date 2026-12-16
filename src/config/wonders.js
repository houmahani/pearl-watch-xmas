// One wonder of nature a night (src/wonders/, beats in data/chapters.js): the elves stop and look, and we see them a little more.
export const WONDERS = {
  // firstSnow: how much more snow falls (a share of the flakes), over how many seconds it swells and fades
  firstSnow: { extraSnow: 0.55, seconds: 14, marvelSeconds: 4 },
  // the frost on the tree: how long it lasts, how much the dots turn icy, how many sparkle at once (share), how fast the sparkles move on
  frost: { seconds: 18, tint: 0.55, colour: "#E4F0FF", sparkleShare: 0.06, sparkleRate: 6, sparkleHeat: 1.8, marvelSeconds: 4 },
  // the northern lights: how long, how high their lower edge (0 top … 1 bottom), how tall the curtains, their two colours (low and high), how bright
  aurora: { seconds: 22, edgeY: 0.3, height: 0.26, low: "#8FF2D8", high: "#B48CFF", strength: 0.85, danceSeconds: 5 },
  // the wild geese: how many, how long they take to cross, how high (share of the height), their size, the gap between two in the V (px)
  geese: {
    count: 9, crossSeconds: 16, leaveRise: 260,   // leaveRise: px/s² they climb away at midnight
    y: 0.16, size: 2.2, gapPixels: 40, waveSeconds: 3, nightInk: "#ECEAFF", nightFrom: 0.6,
    // flights just passing over the night (wonders/passingGeese.js), each drawn between these: when, how many, how high (share of the height), how far apart, how fast, how big, how loose
    passing: { firstAfter: [8, 20], every: [22, 40], count: [3, 11], height: [0.07, 0.3], gapPixels: [26, 48], crossSeconds: [11, 21], size: [1.6, 2.5], wander: [0, 10], flap: [0.8, 1.3] },
  },
  // fireworks once the star is up and the elves thank us: how many, over how long, from where (share of the width, each side), how high they burst (share of the height), the bloom
  fireworks: { count: 16, overSeconds: 9, firstAfter: 1.2, fromShare: [0.08, 0.36], burstHeight: [0.1, 0.4], riseSeconds: [0.9, 1.4], sparks: 80, bloomPixels: 210, sparkSeconds: 2.2, sparkPixels: 2.4, gravity: 40 },
};

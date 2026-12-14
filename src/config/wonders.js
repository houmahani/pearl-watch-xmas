// One wonder of nature a night (src/wonders/, beats in data/chapters.js): the elves stop and look, and we see them a little more.
export const WONDERS = {
  // firstSnow: how much more snow falls (a share of the flakes), over how many seconds it swells and fades
  firstSnow: { extraSnow: 0.55, seconds: 14, marvelSeconds: 4 },
  // the full moon: where it rises across the screen (0 left … 1 right), from and to how high (0 top … 1 bottom), its radius (share of the height), how long it takes to rise, its glow
  moon: { x: 0.76, fromY: 0.62, toY: 0.22, radius: 0.055, riseSeconds: 10, haloRadius: 2.4, haloStrength: 0.18, colour: "#F4EEE2", heat: 0.92, marvelSeconds: 5 },
  // the frost on the tree: how long it lasts, how much the dots turn icy, how many sparkle at once (share), how fast the sparkles move on
  frost: { seconds: 18, tint: 0.55, colour: "#E4F0FF", sparkleShare: 0.06, sparkleRate: 6, sparkleHeat: 1.8, marvelSeconds: 4 },
  // the northern lights: how long, how high their lower edge (0 top … 1 bottom), how tall the curtains, their two colours (low and high), how bright
  aurora: { seconds: 22, edgeY: 0.3, height: 0.26, low: "#8FF2D8", high: "#B48CFF", strength: 0.85, danceSeconds: 5 },
  // the wild geese: how many, how long they take to cross, how high (share of the height), their size, the gap between two in the V (px)
  geese: { count: 9, crossSeconds: 16, y: 0.16, size: 2.2, gapPixels: 40, waveSeconds: 3, nightInk: "#ECEAFF", nightFrom: 0.6 },
};

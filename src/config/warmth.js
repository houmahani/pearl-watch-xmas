// The elves' warmth (src/warmth/): at midnight the pearls the magpies left are the light that keeps the elves warm, and the visitor chooses who gets it.
// One elf needs the night's pearls ÷ the crew. Cold nights in a row: 1 shivers and walks slower (coldPace), illAfter it lies ill at home and works no more, leaveAfter it goes home through the snow.
export const WARMTH = {
  coldPace: 0.6,
  illAfter: 2,
  leaveAfter: 3,
  shiverEvery: 6,         // seconds: a cold elf at rest shivers this often
  shiverSeconds: 2.2,
  sneezeEvery: 5,         // an ill elf sneezes this often
  portrait: { width: 70, height: 92, scale: 1.45 },   // the elves on the midnight card (px)
  leaveMargin: 120,       // px past the screen's edge where a departing elf has gone
};

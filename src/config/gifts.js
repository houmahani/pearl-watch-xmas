// The gifts the elves wrap at the tree's foot while others hang the pearls (src/gifts/).
// spots: where each gift ends up, × half the tree's width from the trunk (negative = left), in the order they are wrapped; size: [width, height] in elf units;
// wrapSeconds: how long one takes (paper, then ribbon, then bow); workers: elves wrapping at once; paper / ribbon: their colours, in turn
export const GIFTS = {
  spots: [-0.42, 0.36, -0.6, 0.55, -0.28, 0.7, -0.78],
  sizes: [[13, 10], [10, 13], [15, 8], [9, 9], [11, 15], [14, 9], [10, 8]],
  wrapSeconds: 6,
  workers: 2,
  paper: ["#E9E4F7", "#D9ECF2", "#F4E4EC", "#E6EFE4", "#F6EEDC", "#E2E3F6"],
  ribbon: ["#B4A2FF", "#8FE0F2", "#D3A4F6", "#FFD88E", "#F6B8D2", "#A8F0D4"],
  ribbonGlow: 10,           // px: the ribbon's halo at night
  steps: [0.45, 0.8],       // share of the wrapping when the paper is on, and when the ribbon is tied (then the bow)
};

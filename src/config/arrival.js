// The arrival (src/arrival/): no card at first, just the tree and the elves. They notice the hand, then a magpie swoops through the tree,
// grains rain, an elf catches them and the crew mends it: the opening card comes once we have seen what the game is.
// noticeAfter: seconds the hand must be on screen before they notice; magpieAfterNotice / magpieAfterArrival: when the magpie comes (after noticing, or anyway);
// cardAfterMagpie: seconds after the magpie has gone before the card
export const ARRIVAL = {
  noticeAfter: 0.6,
  noticeSeconds: 2.8,
  magpieAfterNotice: 2.5,
  magpieAfterArrival: 4,
  cardAfterMagpie: 3,
  // how each one greets the hand that just appeared, facing us
  noticePoses: { eager: "wave", sleepy: "peekaboo", perfectionist: "stare", clumsy: "point" },
};

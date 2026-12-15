// The arrival (src/arrival/): no card at first, just the tree and the elves dressing it. They notice the hand, then the opening card comes, soon.
// noticeAfter: seconds the hand must be on screen before they notice; cardAfterNotice / cardAfterArrival: the card, after noticing, or anyway
export const ARRIVAL = {
  noticeAfter: 0.4,
  noticeSeconds: 2.8,
  cardAfterNotice: 2.6,
  cardAfterArrival: 3.5,
  // how each one greets the hand that just appeared, facing us
  noticePoses: { eager: "wave", sleepy: "peekaboo", perfectionist: "stare", clumsy: "point" },
};

// The arrival (src/arrival/): no card at first, just the tree and the elves. They notice the hand, warn it off the tree,
// and the opening card only comes once the visitor has broken the tree and watched the rescue (or after a while).
// noticeAfter: seconds the hand must be on screen before they notice; warnAfter: seconds after noticing before the warning, once the hand is over the tree;
// cardAfterBreak: seconds of rescue before the card; cardAfterNotice / cardAfterArrival: the card anyway, if the tree is never touched
export const ARRIVAL = {
  noticeAfter: 0.6,
  noticeSeconds: 2.8,
  warnAfter: 2.5,
  cardAfterBreak: 7,
  cardAfterNotice: 12,
  cardAfterArrival: 10,
  // how each one greets the hand that just appeared, facing us
  noticePoses: { eager: "wave", sleepy: "peekaboo", perfectionist: "stare", clumsy: "point" },
};

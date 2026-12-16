// The elves defend the pearls too (crew/defendPearls.js): when a magpie comes, a free elf on the ground decides to take it on, the one the visitor's hand is not covering,
// runs under it and throws a snowball. Each elf has its own aim (chance a throw hits).
// handCovers: px, a magpie this close to the hand is left to the visitor; atOnce: elves defending at the same time (atOnceInRush in the midnight rush); runPace: × its walk;
// throwFrom: px, how close under the magpie it gets before throwing; giveUpSeconds: it throws anyway after running this long; releaseSeconds / flySeconds: the throw;
// hitPixels: how close the snowball must pass; restSeconds: before it may defend again
export const DEFENCE = {
  handCovers: 260,
  atOnce: 1,
  atOnceInRush: 2,          // the midnight rush: two of them defend at once
  runPace: 1.8,
  throwFrom: 140,
  thinkSeconds: 0.2,        // it looks up at the magpie and says so before it runs
  giveUpSeconds: 1.1,
  releaseSeconds: 0.3,
  flySeconds: 0.45,
  hitPixels: 46,
  restSeconds: 3,
  aim: { eager: 0.3, sleepy: 0.2, perfectionist: 0.4, clumsy: 0.15 },   // chance a snowball hits: low, so the pearls truly need the visitor
  ballRadius: 3.2,          // px
  thoughtDash: [2, 6],      // the dotted line from the elf to the magpie it has chosen
  thoughtAlpha: 0.7,
  // once the magpies know the side the visitor guards, an elf watches the other one (crew/sentry.js); treeShare: how far out from the trunk it stands, × half the tree's width
  sentry: { treeShare: 0.8, saySeconds: 3 },
  // while the others work at the tree, a free elf keeps watch for magpies on its own side (crew/keepWatch.js): how far out from the trunk (× half the tree's width), elf units between two lookouts
  lookout: { treeShare: 0.95, spacing: 26 },
  // the gap an elf has just chosen to repair: a faint dotted line from its head, for a moment (crew/drawChoice.js)
  choiceLine: { seconds: 1.4, alpha: 0.45, linePixels: 1.5, ringPixels: 6 },
};

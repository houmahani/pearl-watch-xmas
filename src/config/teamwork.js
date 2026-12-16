import { inGrains } from "./grid.js";

// How the elves help each other (src/crew/board.js and its neighbours). Heights and gaps in elf units (they grow with the elf).
export const TEAMWORK = {
  holdHeight: 70,           // a ladder taller than this is worth someone holding it
  holdGap: 36,              // how far from the ladder's foot the holder stands (a personal space: it never overlaps the climber)
  holdBreakSeconds: 10,
  personalSpace: 40,        // elf units: two standing elves keep this far apart, so we see what each does
  ladderSpace: 34,          // elf units: an elf standing about keeps this far from the foot of a ladder in use
  stepAsidePace: 40,        // elf units/s: how fast one steps aside
  waitLadderGiveUp: 7,      // seconds in line before it puts up a ladder of its own
  ownLadderAside: 60,       // px from the busy one     // an elf that just held a ladder leaves the next one to the others
  heldClimbBoost: 1.4,      // climbing a held ladder: faster
  unheldClimbSlowdown: 0.75,// climbing a tall ladder nobody holds: slower, careful
  grainsPerWorker: inGrains(40), // missing grains for each elf that gets up (a small fall: just one)
  reactionScale: 0.35,      // × each personality's reaction time before it gets up for fallen grains (lower = quicker)
  ladderShareDistance: 170, // px: a gap this close to a standing ladder is reached from it
  ladderLinger: 1.5,          // seconds a free ladder stays up before it's taken away (so the next elf shares it)
  relayDistance: 110,       // cells between the gap and the nearest sand before it's worth asking for a carrier
  tossTime: 1.0,            // seconds the carrier takes to toss the bowl up
  tossRelease: 0.35,        // seconds into the toss when the grains leave its hands
  sandPatience: 12,         // seconds an elf waits up its ladder for sand before giving up
  // the visitor holds a ladder (crew/visitorHold.js): an elf up a tall ladder nobody came to hold asks us after askVisitorAfter seconds; a press kept on the ladder holds it
  // easyUntil: share of the night after which nobody asks us any more (the magpies keep our hands busy)
  visitor: { easyUntil: 0.35, askVisitorAfter: 1.2, askEverySeconds: 30, askChance: 0.5, ringPixels: 30, wordPixels: 20, words: "hold me!", holdingWords: "holding…", reachPixels: 45 },
  // a tower of two (crew/shoulderTower.js): a gap just out of reach from the ground is reached standing on a friend's shoulders (heights in elf units)
  tower: { sink: 3, climbSeconds: 0.6 },   // sink: how far the climber's feet sink into the friend's head
};

import { inCells } from "./grid.js";

// The thief magpie (src/threats/magpie/): it flies to a lookout near a pearl, eyes it, dives, grabs it and flies off with it, lost for good; tapped, it drops it and flees.
// Seconds per stage: teach (the first, taught alone) is slower; past pressure 1, eye and dive shorten by quicken per unit of pressure.
export const MAGPIE = {
  arriveSeconds: 1.8, eyeSeconds: 1.4, diveSeconds: 0.5, fleeSeconds: 1.8,
  teachSlower: 2,           // × every stage's time the first time
  quicken: 0.25,            // eye and dive shorten by this share per unit of pressure past 1 (never below minShare)
  minShare: 0.45,
  lookout: [130, 90],       // px from its pearl where it hovers: across, up
  size: 3.2,                // ink scale
  tapRadius: 56,            // px round it where a tap shoos it
  knockRadius: inCells(6),  // cells knocked loose where it grabs
  peckRadius: inCells(9),   // with no pearl left to steal, it tears at the tree instead
  avoidHand: 300,           // px: it prefers pearls this far from the hand
  avoidElves: 160,          // px: and from the elves
  feathers: 10,             // feathers burst when it is shooed
  featherSeconds: 0.9,
};

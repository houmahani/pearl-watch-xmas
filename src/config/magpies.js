import { inCells } from "./grid.js";

// The thief magpie (src/threats/magpie/): it flies to a lookout near a pearl, eyes it, dives, grabs it and flies off with it, lost for good; tapped, it drops it and flees.
// Seconds per stage: teach (the first, taught alone) is slower; arriving, eyeing and diving get shorter as midnight comes, down to paceAtMidnight × at midnight.
export const MAGPIE = {
  // an elf calls out to the visitor only when it helps: the magpie hard to see (from nightFrom in the evening, or a faint or quiet one) or far from the hand (farPixels);
  // never with the hand within nearPixels, never again before cooldownSeconds; its chance is the elf's own helpful trait
  callOut: { nightFrom: 0.55, farPixels: 420, nearPixels: 200, cooldownSeconds: 9 },
  arriveSeconds: 1.8, eyeSeconds: 1.6, diveSeconds: 0.5, fleeSeconds: 1.8,
  shooedFleeSeconds: 0.55, // tapped, it darts off at once (fast first, then gone), whatever its kind: the tap must feel like it did something
  teachSlower: 2,           // × every stage's time the first time
  paceAtMidnight: 0.75,     // × arrive, eye and dive times at midnight (1 at the start of the night, a straight line between)
  lookoutAngle: [0.25, 1.4],    // radians from straight above its target, towards the side it came from, where it hovers (random between)
  lookoutDistance: [80, 170],   // px from its target
  lookoutMargin: 64,            // px it always hovers inside the screen's edges
  stampClearance: 40,           // px it keeps clear of the stamp (top left) while it hovers, so it never hides behind it
  fromTopChance: 0.3,           // the chance it drops in from the top rather than a side
  peckChance: 0,                // the chance it goes for the tree itself rather than a pearl (always when none hangs)
  size: 4.4,                // ink scale
  tapRadius: 80,            // px round it where a tap shoos it
  knockRadius: inCells(8), // cells knocked loose where it grabs: a rain of grains the elves catch and put back
  peckRadius: inCells(13),  // with no pearl to steal, it tears at the tree instead
  avoidHand: 300,           // px: it prefers pearls this far from the hand
  avoidElves: 160,          // px: and from the elves
  // the magpie king: × size, taps it takes, cells torn round the tip; unstoppable: it crashes through the tree whatever we do (the rebuild)
  king: {
    size: 2, taps: 3, announceSeconds: 3, knockRadius: inCells(16), unstoppable: true,
    // its charge, so the burst reads as its doing: it waits off to one side (lookoutShare × screen width from the tree, riseShare × screen height above the heart),
    // pulls back windupPixels over windupSeconds trembling (everyone braces), charges straight into the heart in chargeSeconds and flies out the far side in throughSeconds
    lookoutShare: 0.38, riseShare: 0.18, windupSeconds: 1.8, windupPixels: 70, tremblePixels: 3, chargeSeconds: 0.32, throughSeconds: 0.8,
    joltSeconds: 0.4,       // the page jolts at the impact
  },
  dustEvery: 0.45,          // seconds between two brushes of its wings on the tree, while it is over it
  dustRadius: inCells(3),   // cells its wings knock loose
  scrambleRadius: inCells(5),   // cells knocked loose where it is chased off the tree
  // the kinds of magpie the nights bring: pace × every stage's time, taps it takes, size ×, faint: how much of it shows before it dives (in the dark)
  variants: {
    fast: { pace: 0.55 },
    big: { taps: 2, size: 1.5 },
    hidden: { faint: 0.16 },
    decoy: { pace: 2.2, decoy: true },      // hovers long, chattering, and never dives: it is there to draw your tap
    silent: { quiet: true, pace: 1.15 },    // comes in without a sound, from the other side
  },
  // the flock's memory of where you guard (magpieMind.js): cunning, the chance a magpie picks the less guarded side; learnAfter taps before they adapt; an elf warns past learnedAbove
  mind: { cunning: 0.7, learnAfter: 4, learnedAbove: 0.7, keepPerNight: 0.6, pearlBonus: 1.5 },
  chatterEvery: 0.9,        // seconds between a decoy's calls
  // cues so it reads at a glance: a soft light round it at night (from: share of the evening), a dotted line to what it eyes, a ring where a tap only just missed (within missReach × tapRadius)
  nightHalo: { colour: "#E6E9FF", blurPixels: 14, from: 0.55 },
  aim: { dashPixels: [2, 7], alpha: 0.55, ringPixels: 16, pulsePerSecond: 2.5 },
  miss: { seconds: 0.45, ringPixels: 30, missReach: 3 },
  hint: { ringPixels: 40, wordPixels: 22, words: "tap to shoo!" },   // round the coming magpie until the visitor has shooed one (firstMagpieHint.js)
  feathers: 10,             // feathers burst when it is shooed
  featherSeconds: 0.9,
};

// The rebuild (src/rebuild/): the magpie king crashes through the tree, it bursts into a cloud of every grain, and the elves pull it back together, a part each.
// Distances in cells, times in seconds.
// burstSpeed: [min, max] cells/s outwards; burstLift: cells/s upwards; swirl: how fast the cloud turns round the tree; drag: speed lost per second;
// cloudReach: × the tree's half height, a grain further out is pulled back; hand: the dust near the hand is carried along with it and eddies round it
// zones: where the tree is cut in four (topShare: the top part, down from the tip; sideShare: × width, the middle part's half width)
// pace: how fast each one pulls its part back (× 1 / zoneSeconds), and with whom the work is shared (secondShare of the grains still to come)
export const REBUILD = {
  burstSpeed: [90, 260],
  burstLift: 50,
  fallenSpread: 160,        // cells: how far beside its spot a fallen grain lifts off the snow
  fallenRise: [140, 320],   // cells/s: how fast it rises into the cloud
  swirl: 0.55,
  drag: 0.7,
  turbulence: 26,           // cells/s² of a slow churning, so the cloud never hangs still
  turbulenceScale: 0.035,   // per cell: the size of its eddies
  cloudReach: 1.15,
  centrePull: 0.35,         // per second: a gentle pull to the tree's heart, so the cloud stays full, not a hollow dome
  floorMargin: 30,          // cells above the ground the cloud keeps (no grains lying still on the ground line)
  floorPush: 6,
  cloudPull: 1.6,
  hand: {
    radius: 150,            // cells round the hand that feel it
    reachSpread: 0.6,       // each grain's own reach, ± half this share
    follow: 9,              // per second: how quickly a grain near the hand takes on its speed
    carry: 1.1,             // × the hand's speed
    swirl: 260,             // cells/s² turning round the hand
    gather: 120,            // cells/s² towards the hand, so a trail clings to it
    velocityEase: 0.06,     // seconds: the hand's speed, eased
    maxSpeed: 1600,         // cells/s
  },
  burstSeconds: 2.6,
  planSeconds: 2.4,
  zoneSeconds: 7,
  finaleFaster: 3.5,   // Play again after the end's burst: the parts fly home this many times faster, the plan is this much shorter
  spread: 0.55,             // share of a part's time over which its grains leave, one after the other: a stream, not a jump
  zones: { topShare: 0.4, sideShare: 0.17 },
  pace: { eager: 1.25, sleepy: 0.45, perfectionist: 1, clumsy: 0.8, nobody: 0.8 },   // nobody: a part with no elf (three elves, four parts) flies home by itself
  askAfter: 1.2,            // into the return, the slowest asks the visitor for help
  tapBoost: 0.5,            // pace added to the slow part by each tap (or space), fading over boostSeconds
  tapBoostMax: 3,
  boostSeconds: 0.9,
  ringPixels: 60,           // the ring pulsing over the part that needs help
  stirRingPixels: 34,       // and round the hand while the dust can be stirred
  wordPixels: 22,
  // the "tap!" over the part that needs help: a paper disc (px, opacity) with an inked edge, its words (px: "tap!", "or space"), the ring's line (px) and strength, and its heartbeat (share, radians a second)
  tapCue: { discPixels: 34, discOpacity: 0.6, edgePixels: 1.2, wordPixels: 22, spacePixels: 13, ringPixels: 1.4, ringStrength: 0.6, beat: 0.04, beatSpeed: 6 },
  helpPace: 1.2,            // pace added by whoever helps
  secondShare: 0.6,
  flightGrow: 1.4,          // × a grain's size, at the middle of its flight home
  cloudGrow: 0.6,           // × its size, in the cloud
  pearlBlow: { speed: 520, lift: 260, homeStagger: 0.15 },   // the crash blows the pearls off (px/s away from the hit, px/s up); they fly home one after the other (s apart) once the tree is back
  dispersedSeconds: 0.8,    // the glow fading out as the tree bursts
  revealSeconds: 0.6,       // the four parts light up in their colours
  endSeconds: 1.2,
  calmAfter: 4,             // seconds with no new magpie once the tree is back
  burstPose: "admire",      // how they watch the cloud
  standApart: 0.13,         // × the tree's width: the top's elf and the middle's stand this far either side of the trunk
};

// The end's burst cloud, ours to play with (game/delightInTheCloud.js): it slowly takes each elf's colour (colourSeconds),
// and the elves on the ground enjoy it, each its own ways, a pose every so often (poseSeconds, gapSeconds: rest between two)
export const CLOUD_PLAY = {
  colourSeconds: 4,
  poseSeconds: 2.4,
  gapSeconds: [0.6, 1.8],
  poses: { eager: ["cheer", "dance", "clap"], sleepy: ["admire", "slowClap", "blowKiss"], perfectionist: ["admire", "clap", "point"], clumsy: ["dance", "laugh", "cheer"] },
};

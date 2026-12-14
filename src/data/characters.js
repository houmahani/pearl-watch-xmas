// Who each elf is: its winter name, in plain words, and the poses that show it best (characters page).
export const CHARACTERS = [
  { personality: "eager", name: "Pip", title: "The eager one", line: "First up when the tree is hit, goes for the biggest hole, slides down the ladder. Juggles grains while it waits.", signature: ["walk", "juggle", "climb", "cheer"] },
  { personality: "sleepy", name: "Moss", title: "The sleepy one", line: "Gets up last and only if needed. Likes low gaps close by and a ladder already standing. Naps up on its perch.", signature: ["yawn", "stretch", "sleep", "dangle"] },
  { personality: "perfectionist", name: "Frost", title: "The perfectionist", line: "Paints slowly and well, climbs for the high gaps, finishes what it started, then steps back to admire.", signature: ["paint", "admire", "stare", "slowClap"] },
  { personality: "clumsy", name: "Bramble", title: "The clumsy one", line: "Always willing to help and happy in a crowd, but trips on the way. Sits and naps between jobs.", signature: ["walk", "trip", "sit", "nap"] },
];
// every pose the elves know (elf/poses.js and elf/poses/), shown on the pose sheet; gasp is idle with a startle
export const POSE_NAMES = [
  "idle", "gasp", "walk", "run", "tiptoe", "carry", "paint", "climb", "slide", "hold", "tossUp", "sweep", "pickUp", "throw", "catch",
  "call", "chat", "point", "wave", "blowKiss", "shoo", "stare", "salute", "bow", "cheer", "clap", "slowClap", "dance", "laugh", "juggle", "peekaboo",
  "admire", "think", "angry", "puzzled", "shrug", "facepalm", "cry", "shiver", "sneeze", "stretch", "yawn", "sit", "nap", "sleep", "lie", "dangle", "trip",
]
// what each trait means, for the bars on the cards
export const TRAIT_LABELS = {
  reaction: "gets up after (s)", helpful: "answers requests", guard: "keen to guard", speed: "walking speed", tripChance: "trips", paintBoost: "paints",
};
export const WEIGHT_LABELS = {
  size: "big holes", height: "high gaps", distance: "long trips", crowd: "others there", danger: "the visitor's hand", continuity: "near its last job", ladder: "a ladder already up",
};

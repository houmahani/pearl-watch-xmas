// The elves' moments of wonder (src/wonder/): along the evening, the ones at rest stop and marvel; at: share of the evening; who: "all" or "one" (picked at random);
// pose: what they do; look: "tree" or "sky" (they face the tree, or one points up); seconds: how long; stagger: seconds between the first and the last one to start
export const WONDER_MOMENTS = [
  { at: 0.6, who: "all", pose: "admire", look: "tree", seconds: 5, stagger: 1.6, firstTime: true },   // the tree lights up (the first time in a run, they all stop and behold it)
  { at: 0.82, who: "one", pose: "point", look: "sky", seconds: 3.2, stagger: 0 },    // the first stars
  { at: 0.98, who: "all", pose: "admire", look: "tree", seconds: 4, stagger: 2.2 },  // night
];

// When the visitor helps, another elf at rest answers in its own way (facing us), besides the one who waves its thanks: pose and seconds per personality.
export const HELPED_REACTIONS = {
  eager: { pose: "clap", seconds: 2.2 },
  sleepy: { pose: "blowKiss", seconds: 2.8 },
  perfectionist: { pose: "bow", seconds: 2.4 },
  clumsy: { pose: "dance", seconds: 2.6 },
};

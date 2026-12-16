// The opening card's little lesson (src/intro/): a magpie by a pearl, to be tapped once before the game. Sizes in CSS px, times in seconds.
export const INTRO = {
  lesson: {
    width: 240, height: 124,
    magpie: { x: 78, y: 50, size: 1, bob: 4, bobSpeed: 4 },   // where it hovers, × its size in the game, how it bobs
    pearl: { x: 162, y: 58, radius: 7, colour: "#D3A4F6", branchTop: 6 },
    ringPixels: 34,
    wordPixels: 19, wordY: 114,
    stolenWordSeconds: 2.8,   // "too slow… it took it!" stays this long, through its return
    shooWordSeconds: 1.8,     // "Like that!" stays this long after a tap
    eyeSeconds: 2.2,       // it eyes the pearl this long, then dives for it if not shooed
    diveSeconds: 0.45,
    stealSeconds: 1.1,     // flying off with the pearl
    tapReach: 70,          // px round the magpie a tap counts (generous: a finger is not a mouse)
    fleeSeconds: 0.5,      // it darts off
    awaySeconds: 0.5,      // then comes back, so it can be tapped again
    stolenAwaySeconds: 0.1, // after a theft it is back almost at once, a new pearl on the branch, so the lesson never goes blank
    returnSeconds: 0.6,
    away: { x: -50, y: -40 }, // where it flies off to (off the canvas, top left)
  },
};

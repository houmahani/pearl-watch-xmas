// The opening card's little lesson (src/intro/): a magpie by a pearl, to be tapped once before the game. Sizes in CSS px, times in seconds.
export const INTRO = {
  lesson: {
    width: 240, height: 124,
    magpie: { x: 92, y: 50, size: 1, bob: 4, bobSpeed: 4 },   // where it hovers, × its size in the game, how it bobs
    pearl: { x: 176, y: 58, radius: 7, colour: "#D3A4F6", branchTop: 6 },
    ringPixels: 34,
    wordPixels: 19, wordY: 114,
    tapReach: 70,          // px round the magpie a tap counts (generous: a finger is not a mouse)
    fleeSeconds: 0.5,      // it darts off
    awaySeconds: 1.4,      // then comes back, so it can be tapped again
    returnSeconds: 0.9,
    away: { x: -50, y: -40 }, // where it flies off to (off the canvas, top left)
  },
};

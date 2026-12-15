// The elves' speech bubbles (src/speech/): how long one stays, its look, how far above the hat.
export const SPEECH = {
  seconds: 2.6,
  quietSeconds: 5,        // never a new bubble sooner than this after the last one (an urgent one excepted)
  fontPixels: 17,
  paddingPixels: 7,
  liftPixels: 10,
  tailPixels: 7,
  followShare: 0.04,     // how much of the way to its elf the bubble drifts each frame (slow, so the words stay still enough to read)
  tailReachPixels: 40,   // the tail still points to the elf while it stays this close to where it spoke
  fadeSeconds: 0.3,
};

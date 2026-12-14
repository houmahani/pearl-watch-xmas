// What a wishing star can give (src/wish/): besides a pearl, a sick elf or an elf back home, a bubble round the tree for a while.
export const WISH = {
  bubble: {
    seconds: 12,            // how long it holds
    fadeSeconds: 2.5,       // it flickers and thins out over its last seconds
    marginPixels: 40,       // round the tree's outline
    widthShare: 0.72,       // of the tree's measured width (its faint lace reaches further than its body)
    sinkPixels: 14,         // how far it sinks into the snow
    rippleSeconds: 0.7,     // a ripple runs over it where something bounces off
  },
};

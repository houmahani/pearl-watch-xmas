// The rescue when the tree is broken (crew/catchFalling.js, crew/scold.js): an elf runs under the falling grains and catches them in its bowl,
// another turns to the visitor and scolds it.
// catch: how long it holds its bowl up, how much faster than a walk it runs, how high above the ground it holds the bowl (cells), how far from the break it will run (px)
export const RESCUE = {
  catch: {
    seconds: 2.4, runPace: 2.2, bowlRowsUp: 22, reachPixels: 520, everySeconds: 3,
    // the big bowl (elf units): half its width, depth, heap height and grains when full, the stream pouring in (grains, height, loops a second), how long it pours after grains arrive (s), grains caught for "Got them!"
    bowl: { halfWidth: 13, depth: 9, rimDip: 2.5, lineScale: 1.4, heapHeight: 7, heapGrains: 46, grainRadius: 1.1, streamGrains: 18, streamHeight: 60, streamSpeed: 1.6, pourSeconds: 0.5, proudAbove: 40 },
  },
  scold: { seconds: 2.2, everySeconds: 12 },
};

// How the elves help each other (src/crew/board.js and its neighbours). Heights and gaps in elf units (they grow with the elf).
export const TEAMWORK = {
  holdHeight: 70,           // a ladder taller than this is worth someone holding it
  holdGap: 15,              // how far from the ladder's foot the holder stands
  heldClimbBoost: 1.4,      // climbing a held ladder: faster
  unheldClimbSlowdown: 0.75,// climbing a tall ladder nobody holds: slower, careful
};

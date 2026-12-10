// Climbing through the branches (src/crew/climbing/). Lengths in tiles of the senses' grid, heights in elf units.
export const CLIMB = {
  footholdGrains: 24,   // grains held in the 3×3 tiles around a spot before an elf can stand there
  startRows: 3,         // tiles above the ground where a climb can begin
  startSpread: 14,      // tiles left or right of the gap where the elf looks for a way in
  reachTiles: 5,        // how far from the gap it can stand and still reach it (arm up, inside the placing radius)
  hopTiles: 4,          // tiles covered by one hop
  hopTime: 0.32,        // seconds for one hop
  hopHeight: 9,         // how high a hop lifts it
  fallGravity: 2400,    // px/s² when a branch gives way under it
};

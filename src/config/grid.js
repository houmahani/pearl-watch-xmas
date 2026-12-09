

// GRID_SCALE: 1 = 320×200 cells, 2 = 640×400 (grains as fine as the style frame).
// Every setting below that is counted in cells or in grains follows it, so changing it is one edit.
export const GRID_SCALE = 2;
export const GRID = { width: 320 * GRID_SCALE, height: 200 * GRID_SCALE };
export const inCells = (value) => Math.round(value * GRID_SCALE);                   // a length in cells
export const inGrains = (value) => Math.round(value * GRID_SCALE * GRID_SCALE);     // a number of grains (an area)
export const WORLD = { width: 2.56, height: 1.6, bottom: -0.85 };   // where the grid sits on screen (screen height = 2)
// A cell is one number: bits 0–1 = type, bits 8–15 = shade, bits 16–23 = hue (where the grain was in the star).
export const CELL = { empty: 0, held: 1, loose: 2, wall: 3 };

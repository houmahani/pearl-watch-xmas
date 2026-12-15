

// GRID_SCALE: 1 = 320×200 cells, 2 = 640×400, 3 = 960×600 (fine enough for every dot of the tree reference to keep its own cell).
// Changing it: re-run tools/measureStyleFrame.py and tools/extractDots.py (GRID in tools/gridFit.py).
// Every setting below that is counted in cells or in grains follows it, so changing it is one edit.
export const GRID_SCALE = 3;
export const GRID = { width: 320 * GRID_SCALE, height: 200 * GRID_SCALE };
export const inCells = (value) => Math.round(value * GRID_SCALE);                   // a length in cells
export const inGrains = (value) => Math.round(value * GRID_SCALE * GRID_SCALE);     // a number of grains (an area)
// WORLD_ZOOM: how big the grid (and so the tree) is on screen; the elves keep their size
export const WORLD_ZOOM = 1.2;
export const WORLD = { width: 2.56 * WORLD_ZOOM, height: 1.6 * WORLD_ZOOM, bottom: -0.92 };   // where the grid sits on screen (screen height = 2)
// A cell is one number: bits 0–1 = type, bits 2–5 = maker, bits 8–15 = shade, bits 16–23 = hue (where the grain was in the tree), bits 24–31 = a measured dot's spot inside its cell.
export const CELL = { empty: 0, held: 1, loose: 2, wall: 3 };
// maker: 0 = the tree's own grain, else 1 + the index of the elf that placed it; it travels with the grain
export const MAKER = { shift: 2, mask: 15, slots: 16, visitor: 15 };   // visitor: the grains the visitor's hand pulled back in the rebuild

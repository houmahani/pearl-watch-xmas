import { CELL, GRID } from "../config/grid.js";
import { measuredDots } from "./measuredDots.js";
import { isInsideTreeCone } from "./treeGeometry.js";

// the reference's dots inside the tree's shape: the trail of dots drifting off beside it is left out
const treeDots = measuredDots.filter(({ cellIndex }) => isInsideTreeCone(cellIndex % GRID.width, Math.floor(cellIndex / GRID.width)));

// the tree as the reference's own dots: one grain per dot, its size in the shade bits, its colour index
export function buildTreeGrid() {
  const cells = new Uint32Array(GRID.width * GRID.height);
  const homeMask = new Uint32Array(GRID.width * GRID.height);   // 1 where the tree had a grain: grains may only go back there
  const homeLooks = new Uint32Array(GRID.width * GRID.height); // each spot's own grain look (size, colour, spot in the cell), so a repaired grain is the very one that was there
  for (const { cellIndex, size, colourIndex, spot } of treeDots) {
    cells[cellIndex] = (CELL.held | (size << 8) | (colourIndex << 16) | (spot << 24)) >>> 0;
    homeMask[cellIndex] = 1;
    homeLooks[cellIndex] = cells[cellIndex] & ~3;
  }
  return { cells, homeMask, homeLooks, grainCount: treeDots.length };
}

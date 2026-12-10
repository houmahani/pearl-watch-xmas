import { buildTreeGrid } from "./buildTreeGrid.js";
import { cells, homeLooks, homeMask } from "../sand/grid.js";
import { holes } from "../crew/holes.js";

export function rebuildTree() {
  const freshTree = buildTreeGrid();
  cells.value.array.set(freshTree.cells);
  cells.value.needsUpdate = true;
  homeMask.value.array.set(freshTree.homeMask);
  homeMask.value.needsUpdate = true;
  homeLooks.value.array.set(freshTree.homeLooks);
  homeLooks.value.needsUpdate = true;
  holes.length = 0;
}
document.getElementById("rebuild").addEventListener("click", rebuildTree);

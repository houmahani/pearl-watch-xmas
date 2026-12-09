import { buildStarGrid } from "./buildStarGrid.js";
import { cells, homeColours, starMask } from "../sand/grid.js";
import { holes } from "../crew/holes.js";

export function rebuildStar() {
  const freshStar = buildStarGrid();
  cells.value.array.set(freshStar.cells);
  cells.value.needsUpdate = true;
  starMask.value.array.set(freshStar.starMask);
  starMask.value.needsUpdate = true;
  homeColours.value.array.set(freshStar.homeColours);
  homeColours.value.needsUpdate = true;
  holes.length = 0;
}
document.getElementById("rebuild").addEventListener("click", rebuildStar);

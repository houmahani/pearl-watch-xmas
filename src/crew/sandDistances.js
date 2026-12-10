import { GRID } from "../config/grid.js";
import { columnSnapshot } from "./senseSand.js";

const distances = new Float32Array(GRID.width);

// For every column, how far (in cells) the nearest sand lying on the ground is: two sweeps, left then right.
export function measureSandDistances() {
  let lastSand = -Infinity;
  for (let column = 0; column < GRID.width; column++) {
    if (columnSnapshot[column] >= 1) lastSand = column;
    distances[column] = column - lastSand;
  }
  lastSand = Infinity;
  for (let column = GRID.width - 1; column >= 0; column--) {
    if (columnSnapshot[column] >= 1) lastSand = column;
    distances[column] = Math.min(distances[column], lastSand - column);
  }
  return distances;
}

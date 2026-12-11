import { GUST } from "../config/weather.js";
import { GRID } from "../config/grid.js";
import { lerp } from "../helpers/math.js";
import { initialTree } from "../sand/grid.js";
import { knockAt } from "../sand/knockAt.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { rememberHole } from "../crew/holes.js";
import { hand } from "../visitor/handIntent.js";

const ATTEMPTS = 12;

// The wind tears a few grains off the tree's windward edge: a random row, the first tree cell met coming from the wind's side.
export function blowGrainsOff(direction) {
  if (hand.breaking) return;   // the hand uses the same knock this frame
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const row = Math.floor(lerp(treeGeometry().topTip.y, GRID.height - 2, Math.random()));
    const column = firstTreeCell(row, direction);
    if (column === null) continue;
    knockAt(column, row, GUST.knockRadius);
    rememberHole(column, row);
    return;
  }
}

function firstTreeCell(row, direction) {
  for (let step = 0; step < GRID.width; step++) {
    const column = direction > 0 ? step : GRID.width - 1 - step;
    if (initialTree.homeMask[row * GRID.width + column] === 1) return column;
  }
  return null;
}

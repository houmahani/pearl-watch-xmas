import { GRID } from "../config/grid.js";
import { PEARLS } from "../config/pearls.js";
import { initialTree } from "../sand/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const SIDE_WOBBLE = 0.12;   // how much each pearl's place out along its tier varies, so they don't line up

// Where the pearls hang (cells): spread down the tree from below the tip, out on the tiers' sides, left and right in turn (never crowded in the middle).
export function buildPearlSpots() {
  const top = Math.round(treeGeometry().topTip.y), base = lowestTreeRow();
  const height = base - top;
  const spots = [];
  for (let pearlIndex = 0; pearlIndex < PEARLS.count; pearlIndex++) {
    const share = pearlIndex / Math.max(1, PEARLS.count - 1);
    const row = Math.round(top + height * (PEARLS.margin[0] + share * (1 - PEARLS.margin[0] - PEARLS.margin[1])));
    const [left, right] = rowExtent(row);
    if (left === null) continue;
    const side = pearlIndex % 2 ? 1 : -1;
    const across = 0.5 + side * (PEARLS.spotSpread / 2) * (1 - SIDE_WOBBLE * ((pearlIndex * 7) % 3) / 2);
    spots.push({ x: Math.round(left + (right - left) * across), y: row });
  }
  return spots;
}

function rowExtent(row) {
  let left = null, right = null;
  for (let column = 0; column < GRID.width; column++) {
    if (initialTree.homeMask[row * GRID.width + column] !== 1) continue;
    left ??= column;
    right = column;
  }
  return [left, right];
}

function lowestTreeRow() {
  for (let row = GRID.height - 1; row > 0; row--) if (rowExtent(row)[0] !== null) return row;
  return GRID.height - 1;
}

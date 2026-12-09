import { GRID } from "../config/grid.js";

// shuffled cell order, so the even pattern has no direction
function shuffledCells(count) {
  const order = new Uint32Array(count);
  for (let index = 0; index < count; index++) order[index] = index;
  for (let index = count - 1; index > 0; index--) {
    const swapWith = Math.floor(Math.random() * (index + 1));
    [order[index], order[swapWith]] = [order[swapWith], order[index]];
  }
  return order;
}

// grains spread evenly, like the reference's branches: each keeps a minimum distance to its neighbours,
// tight where the density is high (an almost regular pattern), wider where it is low
export function pickEvenCells(chanceAt, { minCells, maxCells }) {
  const taken = new Uint8Array(GRID.width * GRID.height);
  for (const cellIndex of shuffledCells(taken.length)) {
    const chance = Math.min(1, chanceAt(cellIndex));
    if (chance <= 0 || Math.random() >= chance) continue;
    // full chance (the branches): the tightest spacing; lower chance: wider
    const spacing = Math.min(maxCells, minCells / Math.sqrt(chance));
    const reach = Math.ceil(spacing);
    const cellX = cellIndex % GRID.width, cellY = Math.floor(cellIndex / GRID.width);
    let isFree = true;
    for (let offsetY = -reach; offsetY <= reach && isFree; offsetY++) {
      for (let offsetX = -reach; offsetX <= reach; offsetX++) {
        const nearX = cellX + offsetX, nearY = cellY + offsetY;
        if (nearX < 0 || nearY < 0 || nearX >= GRID.width || nearY >= GRID.height) continue;
        if (taken[nearY * GRID.width + nearX] && Math.hypot(offsetX, offsetY) < spacing) { isFree = false; break; }
      }
    }
    if (isFree) taken[cellIndex] = 1;
  }
  return taken;
}

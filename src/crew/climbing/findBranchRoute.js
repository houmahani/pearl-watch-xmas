import { GRID } from "../../config/grid.js";
import { CLIMB } from "../../config/climbing.js";
import { SENSES } from "../../config/senses.js";
import { TILES } from "../../senses/senseMaps.js";
import { isFoothold, tileCentreCell } from "./footholds.js";

const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const tileOf = (cell) => ({ x: Math.floor(cell.x / SENSES.tileSize), y: Math.floor(cell.y / SENSES.tileSize) });

// Is this foothold close enough under the gap to reach it?
function canReachFrom(tileX, tileY, gapTile) {
  return tileY > gapTile.y && Math.hypot(tileX - gapTile.x, tileY - gapTile.y) <= CLIMB.reachTiles;
}
// Breadth-first search over the footholds, from the given starting tiles to a spot under the gap.
function searchFootholds(startTiles, gapTile) {
  const parent = new Int32Array(TILES.width * TILES.height).fill(-2);   // -2 = not visited, -1 = a start
  const queue = [];
  for (const tile of startTiles) { parent[tile.y * TILES.width + tile.x] = -1; queue.push(tile.y * TILES.width + tile.x); }
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    const tileX = index % TILES.width, tileY = Math.floor(index / TILES.width);
    if (canReachFrom(tileX, tileY, gapTile)) {
      const tiles = [];
      for (let step = index; step !== -1; step = parent[step]) tiles.unshift({ x: step % TILES.width, y: Math.floor(step / TILES.width) });
      return tiles;
    }
    for (const [offsetX, offsetY] of NEIGHBOURS) {
      const nextX = tileX + offsetX, nextY = tileY + offsetY;
      const next = nextY * TILES.width + nextX;
      if (nextX < 0 || nextY < 0 || nextX >= TILES.width || nextY >= TILES.height || parent[next] !== -2 || !isFoothold(nextX, nextY)) continue;
      parent[next] = index;
      queue.push(next);
    }
  }
  return null;
}
// Every few tiles becomes one hop; the last spot is always kept.
function tilesToHops(tiles) {
  const hops = tiles.filter((tile, tileIndex) => tileIndex % CLIMB.hopTiles === 0);
  if (hops[hops.length - 1] !== tiles[tiles.length - 1]) hops.push(tiles[tiles.length - 1]);
  return hops.map((tile) => tileCentreCell(tile.x, tile.y));
}
// From the ground near the gap, up through the branches: a list of spots (cells) to hop to, or null.
export function findBranchRoute(gapCell) {
  const gapTile = tileOf(gapCell);
  const startTiles = [];
  for (let tileY = TILES.height - CLIMB.startRows; tileY < TILES.height; tileY++) {
    for (let tileX = gapTile.x - CLIMB.startSpread; tileX <= gapTile.x + CLIMB.startSpread; tileX++) if (isFoothold(tileX, tileY)) startTiles.push({ x: tileX, y: tileY });
  }
  const tiles = startTiles.length ? searchFootholds(startTiles, gapTile) : null;
  if (!tiles) return null;
  const hops = tilesToHops(tiles);
  return [{ x: hops[0].x, y: GRID.height }, ...hops];   // starts on the ground, under its first foothold
}
// From where it stands now (a foothold) to a spot under the gap, when its way has been broken.
export function findRouteFrom(cell, gapCell) {
  const startTile = tileOf(cell);
  if (!isFoothold(startTile.x, startTile.y)) return null;
  const tiles = searchFootholds([startTile], tileOf(gapCell));
  return tiles ? tilesToHops(tiles) : null;
}
export const standsOnFoothold = (cell) => cell.y >= GRID.height || isFoothold(tileOf(cell).x, tileOf(cell).y);

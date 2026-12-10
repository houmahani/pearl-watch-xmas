import { GRID } from "../../config/grid.js";
import { CLIMB } from "../../config/climbing.js";
import { SENSES } from "../../config/senses.js";
import { initialTree } from "../../sand/grid.js";
import { TILES } from "../../senses/senseMaps.js";
import { senseAt } from "../../senses/senses.js";

// How many of the tree's grains belong in each tile (when the tree is whole).
const treeGrainsPerTile = new Uint16Array(TILES.width * TILES.height);
initialTree.homeMask.forEach((isTree, cellIndex) => {
  if (isTree !== 1) return;
  const tileX = Math.floor((cellIndex % GRID.width) / SENSES.tileSize);
  const tileY = Math.floor(Math.floor(cellIndex / GRID.width) / SENSES.tileSize);
  treeGrainsPerTile[tileY * TILES.width + tileX]++;
});
const insideTiles = (tileX, tileY) => tileX >= 0 && tileY >= 0 && tileX < TILES.width && tileY < TILES.height;
// Grains the tree holds right now in a tile: what belongs there minus what the GPU senses as missing.
export function heldGrainsAt(tileX, tileY) {
  if (!insideTiles(tileX, tileY)) return 0;
  return Math.max(0, treeGrainsPerTile[tileY * TILES.width + tileX] - senseAt("damage", tileX, tileY));
}
// Solid enough to stand on: enough grains held all around.
export function isFoothold(tileX, tileY) {
  if (!insideTiles(tileX, tileY)) return false;
  let held = 0;
  for (let offsetY = -1; offsetY <= 1; offsetY++) for (let offsetX = -1; offsetX <= 1; offsetX++) held += heldGrainsAt(tileX + offsetX, tileY + offsetY);
  return held >= CLIMB.footholdGrains;
}
export const tileCentreCell = (tileX, tileY) => ({ x: (tileX + 0.5) * SENSES.tileSize, y: (tileY + 0.5) * SENSES.tileSize });

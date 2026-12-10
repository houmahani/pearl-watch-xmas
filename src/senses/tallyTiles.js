import { Fn, If, Loop, instanceIndex, uint, int, float, vec4 } from "three/tsl";
import { CELL, GRID } from "../config/grid.js";
import { SENSES } from "../config/senses.js";
import { cells, homeMask } from "../sand/grid.js";
import { TILES, senseMap, tileCount } from "./senseMaps.js";

const TILE_SIZE = SENSES.tileSize;

// Counts, in every tile, the tree grains missing and the loose grains lying there.
export const tallyTiles = Fn(() => {
  const tileX = int(instanceIndex.mod(uint(TILES.width)));
  const tileY = int(instanceIndex.div(uint(TILES.width)));
  const missing = float(0).toVar();
  const loose = float(0).toVar();
  Loop(TILE_SIZE * TILE_SIZE, ({ i }) => {
    const cellX = tileX.mul(TILE_SIZE).add(int(i).mod(TILE_SIZE));
    const cellY = tileY.mul(TILE_SIZE).add(int(i).div(TILE_SIZE));
    const index = cellY.mul(GRID.width).add(cellX);
    const type = cells.element(index).bitAnd(uint(3));
    If(homeMask.element(index).equal(uint(1)).and(type.notEqual(uint(CELL.held))), () => { missing.addAssign(1); });
    If(type.equal(uint(CELL.loose)), () => { loose.addAssign(1); });
  });
  const previous = senseMap.element(instanceIndex);
  senseMap.element(instanceIndex).assign(vec4(missing, loose, previous.z, previous.w));
})().compute(tileCount);

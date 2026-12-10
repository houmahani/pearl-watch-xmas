import { Fn, If, instanceIndex, instancedArray, uint, int, Loop, Break } from "three/tsl";
import { CELL, GRID } from "../config/grid.js";
import { cells, homeMask } from "./grid.js";

// [column] = pile height (loose grains stacked from the ground up)
// [width + column] = how many tree grains are missing in this column
// [2 × width + column] = the highest row with a missing grain (grid height if none)
export const columnInfo = instancedArray(GRID.width * 3, "uint");
export const measureColumns = Fn(() => {
  const column = int(instanceIndex);
  const missingCount = uint(0).toVar();
  const highestMissing = uint(GRID.height).toVar();
  Loop(GRID.height, ({ i }) => {
    const index = int(i).mul(GRID.width).add(column);
    If(homeMask.element(index).equal(uint(1)).and(cells.element(index).bitAnd(uint(3)).notEqual(uint(CELL.held))), () => {
      missingCount.addAssign(1);
      highestMissing.assign(highestMissing.min(uint(i)));
    });
  });
  const pileHeight = uint(0).toVar();
  Loop(GRID.height, ({ i }) => {
    const row = int(GRID.height - 1).sub(int(i));
    If(cells.element(row.mul(GRID.width).add(column)).bitAnd(uint(3)).notEqual(uint(CELL.loose)), () => { Break(); });
    pileHeight.addAssign(1);
  });
  columnInfo.element(instanceIndex).assign(pileHeight);
  columnInfo.element(instanceIndex.add(uint(GRID.width))).assign(missingCount);
  columnInfo.element(instanceIndex.add(uint(GRID.width * 2))).assign(highestMissing);
})().compute(GRID.width);

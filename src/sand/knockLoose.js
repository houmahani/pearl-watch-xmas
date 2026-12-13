import { Fn, If, instanceIndex, uint, float, vec2, hash, atomicAdd } from "three/tsl";
import { CELL, GRID } from "../config/grid.js";
import { cellCount, cells, counters, hit } from "./grid.js";
import { noteBroken } from "./workLedger.js";

export const knockLoose = Fn(() => {
  const cellX = float(instanceIndex.mod(uint(GRID.width)));
  const cellY = float(instanceIndex.div(uint(GRID.width)));
  const cell = cells.element(instanceIndex);
  const roughEdge = hash(instanceIndex).mul(0.4).add(0.8);    // a ragged hole, not a perfect circle
  const distance = vec2(cellX.sub(hit.cellX), cellY.sub(hit.cellY)).length();
  If(cell.bitAnd(uint(3)).equal(uint(CELL.held)).and(distance.lessThan(hit.radius.mul(roughEdge))), () => {
    noteBroken(cell);
    cell.assign(cell.bitAnd(uint(0xFFFFFFFC)).bitOr(uint(CELL.loose)));
    atomicAdd(counters.element(0), uint(1));
  });
})().compute(cellCount);

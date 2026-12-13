import { Fn, If, instanceIndex, uint, uniform, instancedArray, atomicAdd, atomicStore } from "three/tsl";
import { CELL, MAKER } from "../config/grid.js";
import { cellCount, cells } from "./grid.js";

// Whose work is where. broken: [cause * slots + maker] grains of that maker knocked loose, cause 0 = the hand, 1 = the world.
// standing: [maker] grains of that maker in the tree right now.
export const KNOCK_CAUSE = { hand: 0, world: 1 };
export const brokenWork = instancedArray(new Uint32Array(MAKER.slots * 2), "uint").toAtomic();
export const standingWork = instancedArray(new Uint32Array(MAKER.slots), "uint").toAtomic();
export const knockCause = uniform(KNOCK_CAUSE.hand, "uint");

export const makerOf = (cell) => cell.shiftRight(uint(MAKER.shift)).bitAnd(uint(MAKER.mask));
export const withMaker = (cell, maker) => cell.bitAnd(uint(~(MAKER.mask << MAKER.shift) >>> 0)).bitOr(maker.shiftLeft(uint(MAKER.shift)));

// Counts a grain knocked loose against its maker.
export function noteBroken(cell) {
  const maker = makerOf(cell);
  If(maker.greaterThan(uint(0)), () => { atomicAdd(brokenWork.element(knockCause.mul(uint(MAKER.slots)).add(maker)), uint(1)); });
}

export const clearStandingWork = Fn(() => { atomicStore(standingWork.element(instanceIndex), uint(0)); })().compute(MAKER.slots);
export const countStandingWork = Fn(() => {
  const cell = cells.element(instanceIndex);
  const maker = makerOf(cell);
  If(cell.bitAnd(uint(3)).equal(uint(CELL.held)).and(maker.greaterThan(uint(0))), () => { atomicAdd(standingWork.element(maker), uint(1)); });
})().compute(cellCount);

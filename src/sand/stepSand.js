import { Fn, If, instanceIndex, uint, int, hash, time, select, uniform, abs } from "three/tsl";
import { CELL, GRID } from "../config/grid.js";
import { STORM } from "../config/weather.js";
import { cells, slideChance } from "./grid.js";

// Each GPU thread owns one block, so two threads never move the same grain.
export const blocksWide = GRID.width / 2 + 1;
export const blocksHigh = GRID.height / 2 + 1;

export function readCell(cellX, cellY) {
  const inside = cellX.greaterThanEqual(0).and(cellX.lessThan(GRID.width)).and(cellY.greaterThanEqual(0)).and(cellY.lessThan(GRID.height));
  const safeIndex = select(inside, cellY.mul(GRID.width).add(cellX), int(0));
  return { inside, index: safeIndex, value: select(inside, cells.element(safeIndex), uint(CELL.wall)) };
}
export const isLoose = (value) => value.bitAnd(uint(3)).equal(uint(CELL.loose));
export const isEmpty = (value) => value.equal(uint(CELL.empty));
// the storm's wind on the loose grains (−1 … 1, 1 = to the right), set by weather/gust.js
export const sandWind = uniform(0);

// A loose grain is carried one cell downwind into an empty cell; at the grid's edge it is blown away for good.
function blowAcross(from, to, toInside) {
  If(isLoose(from), () => {
    If(toInside.not(), () => { from.assign(uint(CELL.empty)); })
      .ElseIf(isEmpty(to), () => { to.assign(from); from.assign(uint(CELL.empty)); });
  });
}

// One grain at "top" tries to fall to "below", otherwise slides to "diagonal".
export function fallOrSlide(top, below, diagonal, randomValue) {
  If(isLoose(top), () => {
    If(isEmpty(below), () => {
      below.assign(top);
      top.assign(uint(CELL.empty));
    }).ElseIf(isEmpty(diagonal).and(randomValue.lessThan(slideChance)), () => {
      diagonal.assign(top);
      top.assign(uint(CELL.empty));
    });
  });
}

export function makeSandStep(offset) {
  return Fn(() => {
    const blockX = int(instanceIndex.mod(uint(blocksWide)));
    const blockY = int(instanceIndex.div(uint(blocksWide)));
    const leftX = blockX.mul(2).sub(offset);
    const topY = blockY.mul(2).sub(offset);

    const topLeft = readCell(leftX, topY);
    const topRight = readCell(leftX.add(1), topY);
    const bottomLeft = readCell(leftX, topY.add(1));
    const bottomRight = readCell(leftX.add(1), topY.add(1));

    const cellA = topLeft.value.toVar();
    const cellB = topRight.value.toVar();
    const cellC = bottomLeft.value.toVar();
    const cellD = bottomRight.value.toVar();

    const randomValue = hash(instanceIndex.add(time.mul(997).toUint()).add(uint(offset * 7919)));
    const windRoll = hash(instanceIndex.mul(uint(31)).add(time.mul(613).toUint()).add(uint(offset * 104729 + 17)));
    If(windRoll.lessThan(abs(sandWind).mul(STORM.sandDrift)), () => {
      If(sandWind.greaterThan(0), () => { blowAcross(cellA, cellB, topRight.inside); blowAcross(cellC, cellD, bottomRight.inside); })
        .Else(() => { blowAcross(cellB, cellA, topLeft.inside); blowAcross(cellD, cellC, bottomLeft.inside); });
    });
    // alternate which top grain goes first, so piles don't lean to one side
    If(randomValue.lessThan(0.5), () => {
      fallOrSlide(cellA, cellC, cellD, randomValue.mul(2));
      fallOrSlide(cellB, cellD, cellC, randomValue.mul(2));
    }).Else(() => {
      fallOrSlide(cellB, cellD, cellC, randomValue.sub(0.5).mul(2));
      fallOrSlide(cellA, cellC, cellD, randomValue.sub(0.5).mul(2));
    });

    If(topLeft.inside, () => { cells.element(topLeft.index).assign(cellA); });
    If(topRight.inside, () => { cells.element(topRight.index).assign(cellB); });
    If(bottomLeft.inside, () => { cells.element(bottomLeft.index).assign(cellC); });
    If(bottomRight.inside, () => { cells.element(bottomRight.index).assign(cellD); });
  })().compute(blocksWide * blocksHigh);
}
export const sandSteps = [makeSandStep(0), makeSandStep(1)];

import { Fn, If, instanceIndex, uniform, uint, float, vec2, atomicAdd, atomicSub, atomicStore, atomicLoad } from "three/tsl";
import { CELL, GRID, inGrains } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { renderer } from "../render/renderer.js";
import { cellCount, cells, counters, homeLooks, homeMask } from "./grid.js";

// Scooping and placing each have their own values, so they can never use each other's.
export const scoopWork = { cellX: uniform(0), radius: uniform(SETTINGS.scoopRadius), budget: uniform(SETTINGS.bowlSize), bowl: uniform(3, "uint") };
export const placeWork = { cellX: uniform(0), cellY: uniform(0), radius: uniform(SETTINGS.hitRadius * 2.5), bowl: uniform(3, "uint") };
export const resetScoopCounter = Fn(() => { atomicStore(counters.element(scoopWork.bowl), uint(0)); })().compute(1);
export const resetPlaceCounter = Fn(() => { atomicStore(counters.element(2), uint(0)); })().compute(1);

// Scoop: take loose grains lying near the ground around the elf, up to one bowlful.
// The elf's own counter ends up holding how many grains are in its bowl.
export const scoopGrains = Fn(() => {
  const cellX = float(instanceIndex.mod(uint(GRID.width)));
  const cellY = float(instanceIndex.div(uint(GRID.width)));
  const cell = cells.element(instanceIndex);
  const nearElf = cellX.sub(scoopWork.cellX).abs().lessThan(scoopWork.radius).and(cellY.greaterThan(float(GRID.height).sub(scoopWork.radius.mul(1.5))));
  If(cell.bitAnd(uint(3)).equal(uint(CELL.loose)).and(nearElf), () => {
    const ticket = atomicAdd(counters.element(scoopWork.bowl), uint(1));
    If(ticket.lessThan(scoopWork.budget), () => { cell.assign(uint(CELL.empty)); })
      .Else(() => { atomicSub(counters.element(scoopWork.bowl), uint(1)); });   // bowl full: don't count it
  });
})().compute(cellCount);

// Put back: tidy loose grains stuck in the tree, and fill empty tree cells with what is in the bowl.
// The bowl size is read on the GPU, so the CPU never has to wait for it.
export const placeGrains = Fn(() => {
  const cellX = float(instanceIndex.mod(uint(GRID.width)));
  const cellY = float(instanceIndex.div(uint(GRID.width)));
  const cell = cells.element(instanceIndex);
  const distance = vec2(cellX.sub(placeWork.cellX), cellY.sub(placeWork.cellY)).length();
  const isTreeCell = homeMask.element(instanceIndex).equal(uint(1)).and(distance.lessThan(placeWork.radius));
  If(isTreeCell.and(cell.bitAnd(uint(3)).equal(uint(CELL.loose))), () => {
    cell.assign(cell.bitAnd(uint(0xFFFFFFFC)).bitOr(uint(CELL.held)));
  });
  If(isTreeCell.and(cell.equal(uint(CELL.empty))), () => {
    const ticket = atomicAdd(counters.element(2), uint(1));
    If(ticket.lessThan(atomicLoad(counters.element(placeWork.bowl))), () => {
      cell.assign(uint(CELL.held).bitOr(homeLooks.element(instanceIndex)));   // the grain that was here: same size, colour and spot
      atomicSub(counters.element(0), uint(1));
    });
  });
})().compute(cellCount);
export const emptyBowl = Fn(() => { atomicStore(counters.element(placeWork.bowl), uint(0)); })().compute(1);
// No sand left to scoop (grains stuck where nobody can reach): the elf uses a handful from its pocket.
export const POCKET_GRAINS = inGrains(60);
export const fillPocket = Fn(() => { atomicStore(counters.element(placeWork.bowl), uint(POCKET_GRAINS)); })().compute(1);

// Hand a bowl over: the giver's grains go to the taker's counter, nothing is lost.
export const passWork = { from: uniform(3, "uint"), to: uniform(3, "uint") };
export const passBowl = Fn(() => {
  atomicStore(counters.element(passWork.to), atomicLoad(counters.element(passWork.from)));
  atomicStore(counters.element(passWork.from), uint(0));
})().compute(1);

// GPU jobs: one scoop and one placing per frame. Their values are set at the end of a frame
// and the work runs at the start of the next one, so the GPU always sees fresh values.
export const scoopJobs = [];
export const placeJobs = [];
export const passJobs = [];
export const armedJobs = { scoop: false, place: false, pass: false };
export function armNextJobs() {
  armedJobs.scoop = scoopJobs.length > 0;
  if (armedJobs.scoop) {
    const job = scoopJobs.shift();
    scoopWork.cellX.value = job.column; scoopWork.radius.value = SETTINGS.scoopRadius;
    scoopWork.budget.value = SETTINGS.bowlSize; scoopWork.bowl.value = 3 + job.elfIndex;
  }
  armedJobs.pass = passJobs.length > 0;
  if (armedJobs.pass) {
    const job = passJobs.shift();
    passWork.from.value = 3 + job.fromIndex; passWork.to.value = 3 + job.toIndex;
  }
  armedJobs.place = placeJobs.length > 0;
  if (armedJobs.place) {
    const job = placeJobs.shift();
    placeWork.cellX.value = job.x; placeWork.cellY.value = job.y;
    placeWork.radius.value = SETTINGS.hitRadius * 2.5; placeWork.bowl.value = 3 + job.elfIndex;
    armedJobs.pocket = job.pocket;
  }
}
export function runArmedJobs() {
  if (armedJobs.scoop) { renderer.compute(resetScoopCounter); renderer.compute(scoopGrains); }
  if (armedJobs.pass) renderer.compute(passBowl);
  if (armedJobs.place) {
    if (armedJobs.pocket) renderer.compute(fillPocket);
    renderer.compute(resetPlaceCounter); renderer.compute(placeGrains); renderer.compute(emptyBowl);
  }
  armedJobs.scoop = false; armedJobs.place = false; armedJobs.pass = false;
}

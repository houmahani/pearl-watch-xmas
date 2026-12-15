import { Fn, If, instanceIndex, uniform, uint, float, vec2, min, atomicAdd, atomicSub, atomicStore, atomicLoad } from "three/tsl";
import { CELL, GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { renderer } from "../render/renderer.js";
import { cellCount, cells, counters, homeLooks, homeMask } from "./grid.js";
import { withMaker } from "./workLedger.js";

const BOWL_OFFSET = 3;   // counters[3 + elf index] is that elf's bowl; its maker number is 1 + elf index
const PLACE_REACH = 3.2;   // × hitRadius: how far round its gap an elf puts back one bowlful

// Scooping and placing each have their own values, so they can never use each other's.
export const scoopWork = { cellX: uniform(0), cellY: uniform(0), radius: uniform(SETTINGS.scoopRadius), budget: uniform(SETTINGS.bowlSize), bowl: uniform(3, "uint") };
export const placeWork = { cellX: uniform(0), cellY: uniform(0), radius: uniform(SETTINGS.hitRadius * PLACE_REACH), bowl: uniform(3, "uint") };
export const resetPlaceCounter = Fn(() => { atomicStore(counters.element(2), uint(0)); })().compute(1);

// Scoop: take loose grains around a spot (the ground under the elf, or a clump stuck in the branches), topping the bowl up to one bowlful.
// The elf's own counter holds how many grains are in its bowl; what it didn't use last time is still there.
export const scoopGrains = Fn(() => {
  const cellX = float(instanceIndex.mod(uint(GRID.width)));
  const cellY = float(instanceIndex.div(uint(GRID.width)));
  const cell = cells.element(instanceIndex);
  const nearElf = cellX.sub(scoopWork.cellX).abs().lessThan(scoopWork.radius).and(cellY.sub(scoopWork.cellY).abs().lessThan(scoopWork.radius.mul(1.5)));
  If(cell.bitAnd(uint(3)).equal(uint(CELL.loose)).and(nearElf), () => {
    const ticket = atomicAdd(counters.element(scoopWork.bowl), uint(1));
    If(ticket.lessThan(scoopWork.budget), () => { cell.assign(uint(CELL.empty)); })
      .Else(() => { atomicSub(counters.element(scoopWork.bowl), uint(1)); });   // bowl full: don't count it
  });
})().compute(cellCount);

// Put back: tidy loose grains stuck in the tree, and fill empty tree cells with what is in the bowl.
// The bowl size is read on the GPU, so the CPU never has to wait for it. Every grain put back is signed by the elf.
export const placeGrains = Fn(() => {
  const cellX = float(instanceIndex.mod(uint(GRID.width)));
  const cellY = float(instanceIndex.div(uint(GRID.width)));
  const cell = cells.element(instanceIndex);
  const distance = vec2(cellX.sub(placeWork.cellX), cellY.sub(placeWork.cellY)).length();
  const isTreeCell = homeMask.element(instanceIndex).equal(uint(1)).and(distance.lessThan(placeWork.radius));
  const maker = placeWork.bowl.sub(uint(BOWL_OFFSET - 1));
  If(isTreeCell.and(cell.bitAnd(uint(3)).equal(uint(CELL.loose))), () => {
    cell.assign(withMaker(cell.bitAnd(uint(0xFFFFFFFC)).bitOr(uint(CELL.held)), maker));
  });
  If(isTreeCell.and(cell.equal(uint(CELL.empty))), () => {
    const ticket = atomicAdd(counters.element(2), uint(1));
    If(ticket.lessThan(atomicLoad(counters.element(placeWork.bowl))), () => {
      cell.assign(withMaker(uint(CELL.held).bitOr(homeLooks.element(instanceIndex)), maker));   // the grain that was here: same size, colour and spot
      atomicSub(counters.element(0), uint(1));
    });
  });
})().compute(cellCount);
// Take out of the bowl only what was placed: the rest stays for the next gap.
export const spendBowl = Fn(() => {
  const inBowl = atomicLoad(counters.element(placeWork.bowl));
  atomicStore(counters.element(placeWork.bowl), inBowl.sub(min(atomicLoad(counters.element(2)), inBowl)));
})().compute(1);

// Hand a bowl over: the giver's grains are added to the taker's, nothing is lost.
export const passWork = { from: uniform(3, "uint"), to: uniform(3, "uint") };
export const passBowl = Fn(() => {
  atomicAdd(counters.element(passWork.to), atomicLoad(counters.element(passWork.from)));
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
    scoopWork.cellX.value = job.column; scoopWork.cellY.value = job.row ?? GRID.height; scoopWork.radius.value = SETTINGS.scoopRadius;
    scoopWork.budget.value = SETTINGS.bowlSize; scoopWork.bowl.value = BOWL_OFFSET + job.elfIndex;
  }
  armedJobs.pass = passJobs.length > 0;
  if (armedJobs.pass) {
    const job = passJobs.shift();
    passWork.from.value = BOWL_OFFSET + job.fromIndex; passWork.to.value = BOWL_OFFSET + job.toIndex;
  }
  armedJobs.place = placeJobs.length > 0;
  if (armedJobs.place) {
    const job = placeJobs.shift();
    placeWork.cellX.value = job.x; placeWork.cellY.value = job.y;
    placeWork.radius.value = SETTINGS.hitRadius * PLACE_REACH; placeWork.bowl.value = BOWL_OFFSET + job.elfIndex;
  }
}
export function runArmedJobs() {
  if (armedJobs.scoop) renderer.compute(scoopGrains);
  if (armedJobs.pass) renderer.compute(passBowl);
  if (armedJobs.place) {
    renderer.compute(resetPlaceCounter); renderer.compute(placeGrains); renderer.compute(spendBowl);
  }
  armedJobs.scoop = false; armedJobs.place = false; armedJobs.pass = false;
}

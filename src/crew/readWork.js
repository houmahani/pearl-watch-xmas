import { MAKER } from "../config/grid.js";
import { LEARNING } from "../config/learning.js";
import { renderer } from "../render/renderer.js";
import { KNOCK_CAUSE, brokenWork, clearStandingWork, countStandingWork, standingWork } from "../sand/workLedger.js";
import { crew } from "./crew.js";
import { learnFromBrokenWork } from "./learning/lessons.js";

const READ_EVERY = 0.25;   // seconds
// The CPU's copy of the work ledger: per maker, grains standing in the tree and grains knocked loose (in all, by the hand, by the world).
const ledger = { standing: new Uint32Array(MAKER.slots), broken: new Uint32Array(MAKER.slots * 2), lastBroken: null };
const reading = { busy: false, lastTime: -Infinity };

const makerOfElf = (elf) => elf.index + 1;
// How much of the tree is this elf's own work, and how much of it was broken.
export const workOf = (elf) => ({
  standing: ledger.standing[makerOfElf(elf)] ?? 0,
  brokenByHand: ledger.broken[KNOCK_CAUSE.hand * MAKER.slots + makerOfElf(elf)] ?? 0,
  brokenByWorld: ledger.broken[KNOCK_CAUSE.world * MAKER.slots + makerOfElf(elf)] ?? 0,
});

// every grain knocked loose by the world (birds, wind) so far, counted on the GPU
export const brokenByWorldInAll = () => ledger.broken.slice(KNOCK_CAUSE.world * MAKER.slots, (KNOCK_CAUSE.world + 1) * MAKER.slots).reduce((sum, count) => sum + count, 0);

export function refreshWork(seconds) {
  if (reading.busy || seconds - reading.lastTime < READ_EVERY) return;
  reading.busy = true;
  reading.lastTime = seconds;
  renderer.compute(clearStandingWork);
  renderer.compute(countStandingWork);
  Promise.all([renderer.getArrayBufferAsync(standingWork.value), renderer.getArrayBufferAsync(brokenWork.value)])
    .then(([standing, broken]) => { ledger.standing = new Uint32Array(standing); ledger.broken = new Uint32Array(broken); feelBrokenWork(seconds); })
    .catch(() => {})
    .finally(() => { reading.busy = false; });
}

// Each elf feels the grains of its own that the hand knocked loose since the last copy, to the grain.
function feelBrokenWork(seconds) {
  const lastBroken = ledger.lastBroken ?? ledger.broken;
  ledger.lastBroken = ledger.broken;
  for (const elf of crew) {
    const slot = KNOCK_CAUSE.hand * MAKER.slots + makerOfElf(elf);
    const grainsLost = ledger.broken[slot] - lastBroken[slot];
    if (grainsLost >= LEARNING.rebrokenGrains) learnFromBrokenWork(elf, grainsLost, seconds);
  }
}

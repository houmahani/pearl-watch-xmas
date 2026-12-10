import { ELF, LAP } from "../config/elf.js";
import { view } from "../world/view.js";
import { drawWalker, lapPoint } from "./treeLap.js";

const runner = {};

// ?orbit: one elf runs round the trunk without stopping, to check the tree's depth
export function drawOrbitRunner(seconds) {
  const { worldX, worldZ } = lapPoint(seconds / LAP.lapSeconds * Math.PI * 2);
  drawWalker(runner, worldX, worldZ, ELF.scale * view.scale, seconds * 1.6);
}

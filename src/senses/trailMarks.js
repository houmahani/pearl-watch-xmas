import { uniform } from "three/tsl";
import { Vector4 } from "three/webgpu";
import { SENSES } from "../config/senses.js";

export const MAX_MARKS = 16;   // marks laid in one frame: every elf plus the hand
// each mark: x, y = tile, z = busy amount, w = danger amount
export const markUniforms = Array.from({ length: MAX_MARKS }, () => uniform(new Vector4()));
const pendingMarks = [];

// Leaves a trail at a cell this frame; kind is "busy" or "danger".
export function leaveMark(cellX, cellY, kind, deltaSeconds) {
  if (pendingMarks.length >= MAX_MARKS) return;
  const busy = kind === "busy" ? SENSES.busyRate * deltaSeconds : 0;
  const danger = kind === "danger" ? SENSES.dangerRate * deltaSeconds : 0;
  pendingMarks.push([cellX / SENSES.tileSize, cellY / SENSES.tileSize, busy, danger]);
}
// Hands this frame's marks to the GPU, then forgets them.
export function flushMarks() {
  markUniforms.forEach((markUniform, markIndex) => {
    const mark = pendingMarks[markIndex];
    if (mark) markUniform.value.set(...mark);
    else markUniform.value.set(0, 0, 0, 0);
  });
  pendingMarks.length = 0;
}

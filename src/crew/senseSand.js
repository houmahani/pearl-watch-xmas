import { GRID } from "../config/grid.js";
import { renderer } from "../render/renderer.js";
import { columnInfo, measureColumns } from "../sand/measureColumns.js";
import { cellToScreen, groundScreenY, screenXToCell } from "../world/screenMapping.js";

// Reading from the GPU can stall, so the elf never waits for it: it uses the latest copy it has.
export let columnSnapshot = new Uint32Array(GRID.width * 3);
export let readingColumns = false;
export let lastColumnRead = 0;
export let lastSuccessfulRead = -Infinity;
// If pile heights stop arriving, the elf falls back to guessing the pile is under the hole.
export const sensingIsLive = () => performance.now() - lastSuccessfulRead < 1500;
export function refreshColumns(seconds) {
  if (seconds - lastColumnRead < 0.15) return;
  if (readingColumns && seconds - lastColumnRead < 1) return;
  lastColumnRead = seconds;
  readingColumns = true;
  renderer.compute(measureColumns);
  renderer.getArrayBufferAsync(columnInfo.value)
    .then((buffer) => { columnSnapshot = new Uint32Array(buffer); lastSuccessfulRead = performance.now(); })
    .catch(() => {})
    .finally(() => { readingColumns = false; });
}

export const cellPixelHeight = () => cellToScreen(0, GRID.height - 1).y - cellToScreen(0, GRID.height).y;
export function pileHeightAt(screenX) {
  if (!sensingIsLive()) return 0;
  const column = Math.round(screenXToCell(screenX));
  if (column < 0 || column >= GRID.width) return 0;
  return columnSnapshot[column];
}
// The elf stands on top of whatever sand is under its feet.
export const surfaceScreenY = (screenX) => groundScreenY() + pileHeightAt(screenX) * cellPixelHeight();

export const missingIn = (column) => columnSnapshot[GRID.width + column];
export const highestMissingIn = (column) => columnSnapshot[GRID.width * 2 + column];
export function totalMissing() {
  let total = 0;
  for (let column = 0; column < GRID.width; column++) total += missingIn(column);
  return total;
}

import { CELL } from "../config/grid.js";
import { DUST } from "../config/look.js";
import { initialStar } from "../sand/grid.js";
import { placeAroundDust } from "./kinds/aroundDust.js";
import { placeForegroundDust } from "./kinds/foregroundDust.js";
import { placeGroundDust } from "./kinds/groundDust.js";
import { placeFallingDust } from "./kinds/fallingDust.js";

// every kind of dust, one after the other in the same buffers
const DUST_KINDS = [placeAroundDust, placeForegroundDust, placeGroundDust, placeFallingDust];
const KIND_COUNTS = [DUST.around.count, DUST.foreground.count, DUST.ground.count, DUST.falling.count];

export function buildDustLayout() {
  const count = KIND_COUNTS.reduce((total, kindCount) => total + kindCount, 0);
  const layout = { count, places: new Float32Array(count * 4), colours: new Float32Array(count * 4), motion: new Float32Array(count * 4), falls: new Float32Array(count * 4) };
  const heldCells = [];
  initialStar.cells.forEach((cell, cellIndex) => { if ((cell & 3) === CELL.held) heldCells.push(cellIndex); });
  let nextIndex = 0;
  for (const placeKind of DUST_KINDS) nextIndex += placeKind(layout, nextIndex, heldCells);
  return layout;
}

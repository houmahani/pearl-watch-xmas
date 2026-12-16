import { CELL } from "../config/grid.js";
import { DUST } from "../config/look.js";
import { initialTree } from "../sand/grid.js";
import { placeAroundDust } from "./kinds/aroundDust.js";
import { placeForegroundDust } from "./kinds/foregroundDust.js";
import { placeGroundDust } from "./kinds/groundDust.js";
import { placeFallingDust } from "./kinds/fallingDust.js";
import { placeBokehDust, placeSkyDust } from "./kinds/skyDust.js";

// every kind of dust, one after the other in the same buffers
const DUST_KINDS = [placeAroundDust, placeForegroundDust, placeGroundDust, placeFallingDust, placeSkyDust, placeBokehDust];
const KIND_COUNTS = [DUST.around.count, DUST.foreground.count, DUST.ground.count, DUST.falling.count, DUST.sky.count, DUST.bokeh.count];

export function buildDustLayout() {
  const count = KIND_COUNTS.reduce((total, kindCount) => total + kindCount, 0);
  const skyFrom = KIND_COUNTS.slice(0, DUST_KINDS.indexOf(placeSkyDust)).reduce((total, kindCount) => total + kindCount, 0);   // the sky motes and the bokeh come last
  const layout = { count, skyFrom, places: new Float32Array(count * 4), colours: new Float32Array(count * 4), motion: new Float32Array(count * 4), falls: new Float32Array(count * 4) };
  const heldCells = [];
  initialTree.cells.forEach((cell, cellIndex) => { if ((cell & 3) === CELL.held) heldCells.push(cellIndex); });
  let nextIndex = 0;
  for (const placeKind of DUST_KINDS) nextIndex += placeKind(layout, nextIndex, heldCells);
  return layout;
}

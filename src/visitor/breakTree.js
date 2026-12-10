import { GRID } from "../config/grid.js";
import { renderer } from "../render/renderer.js";
import { hit, initialTree } from "../sand/grid.js";
import { knockLoose } from "../sand/knockLoose.js";
import { pointer, screenToCell } from "../input/drag.js";
import { rememberHole } from "../crew/holes.js";
import { leaveMark } from "../senses/trailMarks.js";
import { triggerGasp } from "../crew/gasp.js";
import { noteBreaking } from "../crew/rememberHits.js";
import { learnFromBreak } from "../crew/learning/lessons.js";
import { hand } from "./handIntent.js";
import { noteBreakEvidence } from "./visitorBelief.js";
import { sulkIfBetrayed } from "./sulk.js";

// The breaking hand knocks grains loose, and the crew takes note: where, how long, and what it says about the visitor.
export function breakUnderHand(seconds, deltaSeconds) {
  if (!hand.breaking) return;
  const cell = screenToCell(pointer.screen.x, pointer.screen.y);
  hit.cellX.value = cell.x; hit.cellY.value = cell.y;
  renderer.compute(knockLoose);
  if (cell.x <= 0 || cell.x >= GRID.width || cell.y <= 0 || cell.y >= GRID.height) return;
  rememberHole(cell.x, cell.y);
  leaveMark(cell.x, cell.y, "danger", deltaSeconds);
  if (initialTree.homeMask[Math.floor(cell.y) * GRID.width + Math.floor(cell.x)] === 1) triggerGasp(seconds);
  if (!noteBreaking(pointer.screen.x, cell, deltaSeconds)) return;
  learnFromBreak(cell.x, cell.y, seconds);
  noteBreakEvidence(deltaSeconds);
  if (!pointer.press.strokeNoted) { pointer.press.strokeNoted = true; sulkIfBetrayed(seconds); }
}

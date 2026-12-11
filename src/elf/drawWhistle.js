import { PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

const NOTES = 3;
const NOTE_RATE = 0.7;       // notes leaving the mouth per second, each
const NOTE_TRAVEL = { forward: 18, up: 14 };   // elf units a note drifts before it fades

// Little music notes floating out of a whistling mouth, forward and up, swaying as they fade.
export function drawWhistle(mouth, seconds) {
  context.strokeStyle = PUPPET_PALETTE.ink;
  for (let noteIndex = 0; noteIndex < NOTES; noteIndex++) {
    const age = (seconds * NOTE_RATE + noteIndex / NOTES) % 1;
    const head = {
      x: mouth.x + 3 + age * NOTE_TRAVEL.forward,
      y: mouth.y - 2 - age * NOTE_TRAVEL.up + Math.sin(age * 9 + noteIndex * 2) * 1.4,
    };
    context.globalAlpha = Math.min(1, (1 - age) * 2) * Math.min(1, age * 6);
    drawDot(head, 0.9);
    const stemTop = { x: head.x + 0.8, y: head.y - 3.6 };
    drawTaperedCurve({ x: head.x + 0.8, y: head.y }, { x: head.x + 0.8, y: head.y - 1.8 }, stemTop, 0.55);
    drawTaperedCurve(stemTop, { x: stemTop.x + 1.4, y: stemTop.y + 0.6 }, { x: stemTop.x + 1.8, y: stemTop.y + 2 }, 0.55);
  }
  context.globalAlpha = 1;
}

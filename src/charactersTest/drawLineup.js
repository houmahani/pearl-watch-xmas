import { CHARACTERS } from "../data/characters.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { VISITOR } from "../config/visitor.js";
import { pseudoRandom } from "../helpers/math.js";
import { drawElf } from "../elf/drawElf.js";
import { castState } from "./castState.js";
import { drawElvesOn, sizeElfCanvas } from "../draw/elfCanvas.js";

const GROUND_SHARE = 0.85;
const SIZE_BASE = 0.92, SIZE_SPREAD = 0.16, SIZE_SEED = 11;   // the same size variation as in the scene (crew/crew.js)
const HEAD_HEIGHT = ELF.legLength + ELF.bodyHeight + ELF.headRadius;

// The four side by side at their relative sizes, standing on one line, eyes on the cursor.
export function drawLineup(canvas, seconds) {
  const width = canvas.parentElement.clientWidth;
  const height = CHARACTERS_PAGE.lineupHeight;
  if (parseFloat(canvas.style.width) !== width) sizeElfCanvas(canvas, width, height);
  const groundY = height * GROUND_SHARE;
  const canvasBox = canvas.getBoundingClientRect();
  drawElvesOn(canvas, CHARACTERS_PAGE.lineupElfScale, (canvasContext) => {
    canvasContext.strokeStyle = PUPPET_PALETTE.ink;
    canvasContext.globalAlpha = 0.25;
    canvasContext.beginPath(); canvasContext.moveTo(0, groundY); canvasContext.lineTo(width, groundY); canvasContext.stroke();
    canvasContext.globalAlpha = 1;
    CHARACTERS.forEach((character, elfIndex) => {
      const size = SIZE_BASE + pseudoRandom(elfIndex + SIZE_SEED) * SIZE_SPREAD;
      const groundX = width * (elfIndex + 1) / (CHARACTERS.length + 1);
      ELF.scale = CHARACTERS_PAGE.lineupElfScale * size;
      const gaze = gazeTowards(groundX + canvasBox.left, groundY - HEAD_HEIGHT * ELF.scale + canvasBox.top);
      ELF.facing = gaze.facing;
      drawElf(groundX, groundY, "idle", seconds + elfIndex * 2, { gaze: gaze.eyes, reaction: character.personality });
    });
  });
}
function gazeTowards(headX, headY) {
  if (!castState.pointer) return { facing: 1, eyes: { x: 0, y: 0 } };
  const deltaX = castState.pointer.x - headX, deltaY = castState.pointer.y - headY;
  const length = Math.hypot(deltaX, deltaY) || 1;
  const facing = Math.sign(deltaX) || 1;
  return { facing, eyes: { x: Math.abs(deltaX) / length * VISITOR.eyeShift, y: deltaY / length * VISITOR.eyeShift } };
}

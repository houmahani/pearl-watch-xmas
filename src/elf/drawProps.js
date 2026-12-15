import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { pseudoRandom } from "../helpers/math.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";
import { drawCatchBowl } from "./drawCatchBowl.js";

const BOWL_SPECKS = 9;

const BRISTLES = 7;

// What an elf holds in its front hand: a brush, a bowl of grains, a checklist, a grain.
export function drawHeldProp(prop, hand, bowl) {
  if (prop === "catchBowl") drawCatchBowl(hand, bowl);
  if (prop === "sheet") drawSheet(hand);
  if (prop === "grain") drawDot({ x: hand.x + 0.8, y: hand.y - 1.2 }, 1);
  if (prop === "brush") {
    const brushTip = { x: hand.x + 9, y: hand.y - 6 };
    drawTaperedCurve(hand, { x: hand.x + 4.5, y: hand.y - 3.2 }, brushTip, 0.8);
    drawDot(brushTip, 1.3);
  }
  if (prop === "bowl") {
    const bowlCentre = { x: hand.x + 1, y: hand.y + 2 };
    drawTaperedCurve({ x: bowlCentre.x - 7, y: bowlCentre.y - 2 }, { x: bowlCentre.x, y: bowlCentre.y + 9 }, { x: bowlCentre.x + 7, y: bowlCentre.y - 2 });
    drawTaperedCurve({ x: bowlCentre.x - 7, y: bowlCentre.y - 2 }, bowlCentre, { x: bowlCentre.x + 7, y: bowlCentre.y - 2 }, 0.7);
    for (let speckIndex = 0; speckIndex < BOWL_SPECKS; speckIndex++) {
      drawDot({ x: bowlCentre.x - 5 + speckIndex * 1.2, y: bowlCentre.y - 2.5 - pseudoRandom(speckIndex) * 2.5 }, 0.8);
    }
  }
}

export function drawLadder(ladderHeight) {
  drawTaperedCurve({ x: -2, y: 0 }, { x: -1.5, y: -ladderHeight / 2 }, { x: -1, y: -ladderHeight }, 0.9);
  drawTaperedCurve({ x: 10, y: 0 }, { x: 10.5, y: -ladderHeight / 2 }, { x: 11, y: -ladderHeight }, 0.9);
  for (let rungY = -6; rungY > -ladderHeight; rungY -= 9) {
    drawTaperedCurve({ x: -2, y: rungY }, { x: 4, y: rungY + 0.4 }, { x: 10, y: rungY }, 0.7);
  }
}

// a little pebble lying on the ground, the kind you trip over
export function drawPebble(x) {
  context.beginPath();
  context.ellipse(x, -1.1, 2, 1.3, 0, 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  context.lineWidth = ELF.lineWidth * 0.8;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.stroke();
  drawDot({ x: x + 0.6, y: -1.5 }, 0.3);
}

// a small sheet of paper with lines and ticks, held up to be read
function drawSheet(hand) {
  const corner = { x: hand.x - 1, y: hand.y - 6 };
  context.save();
  context.translate(corner.x, corner.y);
  context.rotate(-0.15);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fillRect(0, 0, 5, 6.5);
  context.lineWidth = ELF.lineWidth * 0.7;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.strokeRect(0, 0, 5, 6.5);
  for (let lineIndex = 0; lineIndex < 3; lineIndex++) {
    drawTaperedCurve({ x: 2, y: 1.6 + lineIndex * 1.7 }, { x: 3, y: 1.6 + lineIndex * 1.7 }, { x: 4.2, y: 1.6 + lineIndex * 1.7 }, 0.45);
    drawTaperedCurve({ x: 0.6, y: 1.5 + lineIndex * 1.7 }, { x: 0.9, y: 1.9 + lineIndex * 1.7 }, { x: 1.5, y: 1 + lineIndex * 1.7 }, 0.45);
  }
  context.restore();
}

// a broom: a long handle from top to the bristles on the ground ({ top, bottom }, elf units)
export function drawBroom({ top, bottom }) {
  drawTaperedCurve(top, { x: (top.x + bottom.x) / 2, y: (top.y + bottom.y) / 2 }, bottom, 0.9);
  for (let bristleIndex = 0; bristleIndex < BRISTLES; bristleIndex++) {
    const spread = (bristleIndex / (BRISTLES - 1) - 0.5) * 7;
    drawTaperedCurve({ x: bottom.x, y: bottom.y - 1.5 }, { x: bottom.x + spread * 0.5, y: bottom.y }, { x: bottom.x + spread + 1, y: 0 }, 0.7);
  }
}

import { context } from "../draw/overlay.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { VISITOR } from "../config/visitor.js";
import { belief, kindness, relentlessness } from "./visitorBelief.js";
import { guardAfter, guardsWanted, wariness } from "./crewWariness.js";

const CORNER = { x: 16, y: 24 };   // px from the top left
const LINE_HEIGHT = 14;            // px
const BAR_WIDTH = 120;             // px: a share of 1
const BAR_HEIGHT = 4;              // px
const TITLE_FONT = "12px ui-monospace, monospace";
const LABEL_FONT = "11px ui-monospace, monospace";

function drawBar(label, share, marks, y) {
  context.fillText(label, CORNER.x, y);
  const barX = CORNER.x + BAR_WIDTH * 0.75;
  context.strokeRect(barX, y - BAR_HEIGHT - 2, BAR_WIDTH, BAR_HEIGHT);
  context.fillRect(barX, y - BAR_HEIGHT - 2, BAR_WIDTH * share, BAR_HEIGHT);
  for (const mark of marks) context.fillRect(barX + BAR_WIDTH * mark, y - BAR_HEIGHT - 4, 1, BAR_HEIGHT + 4);
  context.fillText(share.toFixed(2), barX + BAR_WIDTH + 6, y);
}
// With the senses view: what the crew believes about the visitor, and what it changes.
export function drawBelief() {
  context.fillStyle = PUPPET_PALETTE.ink;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = 1;
  context.font = TITLE_FONT;
  context.fillText(`the visitor, for the elves: ${belief.label}`, CORNER.x, CORNER.y);
  context.font = LABEL_FONT;
  drawBar("kindness", kindness(), [VISITOR.breakerBelow, VISITOR.helperAbove], CORNER.y + LINE_HEIGHT * 1.5);
  drawBar("relentless", relentlessness(), [VISITOR.relentlessAbove], CORNER.y + LINE_HEIGHT * 2.5);
  context.fillText(`help ${belief.help.toFixed(1)} · breaking ${belief.breaking.toFixed(1)} s · recent ${belief.recentBreaking.toFixed(1)} s`, CORNER.x, CORNER.y + LINE_HEIGHT * 3.5);
  context.fillText(`wariness ${wariness().toFixed(2)} · guard after ${guardAfter().toFixed(1)} s · guards ${guardsWanted()}`, CORNER.x, CORNER.y + LINE_HEIGHT * 4.5);
}

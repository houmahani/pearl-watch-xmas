import { context } from "../draw/overlay.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { cellToScreen } from "../world/screenMapping.js";
import { crew } from "./crew.js";
import { CREW_STATE_BUSY } from "./claims.js";
import { traitsOf } from "./personalities.js";

// the words for each reason, said as the elf would think it
const REASON_WORDS = { size: "a big hole", height: "high up", distance: "far away", crowd: "the others", danger: "the hand", continuity: "my last job", ladder: "a ladder already up" };
const DASH = [3, 4];
const LABEL_FONT = "11px ui-monospace, monospace";
const LABEL_LIFT = 8;   // px above the target

// The reason that weighed most in the choice, with its sign: wanted or put up with.
function mainReason(choice, weights) {
  let best = null;
  for (const reason in weights) {
    const pull = weights[reason] * choice.feelings[reason];
    if (!best || Math.abs(pull) > Math.abs(best.pull)) best = { reason, pull };
  }
  return `${best.pull >= 0 ? "for" : "despite"} ${REASON_WORDS[best.reason]}`;
}
// a helper: a dotted line to the elf it helps
function drawHelpLine(elf) {
  const climber = elf.request.from;
  context.beginPath();
  context.moveTo(elf.x, elf.y);
  context.lineTo(climber.x, climber.y);
  context.stroke();
  const job = elf.request.kind === "holdLadder" ? "holding" : "bringing sand to";
  context.fillText(`${elf.personality}: ${job} ${climber.personality}`, elf.x, elf.y + LABEL_LIFT * 2);
}
// with the senses view: a dotted line from each working elf to the gap it chose, and why.
export function drawIntentions() {
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.fillStyle = PUPPET_PALETTE.ink;
  context.font = LABEL_FONT;
  context.setLineDash(DASH);
  for (const elf of crew) {
    if (elf.request) { drawHelpLine(elf); continue; }
    if (!CREW_STATE_BUSY.has(elf.task) || !elf.hole || !elf.choice) continue;
    const target = cellToScreen(elf.hole.x, elf.hole.y);
    context.beginPath();
    context.moveTo(elf.x, elf.y);
    context.lineTo(target.x, target.y);
    context.stroke();
    context.fillText(`${elf.personality}: ${mainReason(elf.choice, traitsOf(elf).weights)}`, target.x, target.y - LABEL_LIFT);
  }
  context.setLineDash([]);
}

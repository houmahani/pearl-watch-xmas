import { ELF } from "../config/elf.js";
import { VISITOR } from "../config/visitor.js";

const MAX_STEP_SECONDS = 0.1;
const elfHeight = () => ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2 + ELF.hatHeight;   // elf units, feet to hat tip

// The hand wiggling over an elf tickles it: rub it enough and it bursts out laughing; make it laugh too much and it gets cross.
// memory: the elf's own ({}), feet: where its feet stand on screen, scale: px per elf unit, point: the hand (null when away or pressed).
// Returns "laugh", "cross" or null; memory.over says whether the hand is over it.
export function stepTickle(memory, feet, scale, point, seconds) {
  const stepSeconds = Math.min(MAX_STEP_SECONDS, seconds - (memory.lastSeconds ?? seconds));
  memory.lastSeconds = seconds;
  memory.rubbed = (memory.rubbed ?? 0) * Math.exp(-stepSeconds / VISITOR.tickleMemory);
  memory.laughed = (memory.laughed ?? 0) * Math.exp(-stepSeconds / VISITOR.laughMemory);
  const height = elfHeight() * scale;
  memory.over = Boolean(point) && Math.abs(point.x - feet.x) < ELF.bodyWidth * VISITOR.tickleReach * scale && point.y < feet.y && point.y > feet.y - height;
  if (memory.over && memory.lastPoint) memory.rubbed += Math.hypot(point.x - memory.lastPoint.x, point.y - memory.lastPoint.y) / height;
  memory.lastPoint = memory.over ? { ...point } : null;
  if (seconds < (memory.crossUntil ?? 0)) { memory.rubbed = 0; return "cross"; }
  if (memory.rubbed > VISITOR.tickleRub) {
    memory.laughUntil = seconds + VISITOR.laughTime;
    memory.rubbed = 0;
  }
  const laughing = seconds < (memory.laughUntil ?? 0);
  if (laughing) memory.laughed += stepSeconds;
  if (memory.laughed > VISITOR.laughTooMuch) {
    memory.crossUntil = seconds + VISITOR.crossTime;
    memory.laughUntil = 0;
    memory.laughed = 0;
    return "cross";
  }
  return laughing ? "laugh" : null;
}

import { ELF } from "../config/elf.js";
import { ELF_NIGHT } from "../config/evening.js";
import { context } from "../draw/overlay.js";
import { drawInkCircle } from "../draw/ink.js";
import { elfNight } from "../evening/elfNight.js";

const PLAIN_POMPOM = "#E9ECFF";   // for an elf without its own colour

// The pompom at the hat's tip, in the elf's own colour day and night; at night it glows like a small fairy light.
export function drawPompom(tip, look) {
  if (look.pompom === false) return;
  const glow = elfNight.amount;
  context.save();
  const colour = look.colour ?? PLAIN_POMPOM;
  context.shadowColor = colour;
  context.shadowBlur = ELF_NIGHT.pompomGlowPixels * glow;
  drawInkCircle({ x: tip.x, y: tip.y - ELF.pompomRadius * 0.6 }, ELF.pompomRadius, colour);
  context.restore();
}

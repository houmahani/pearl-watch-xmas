import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { ELF_NIGHT } from "../config/evening.js";
import { context } from "../draw/overlay.js";
import { drawInkCircle } from "../draw/ink.js";
import { mixHex } from "../helpers/color.js";
import { elfNight } from "../evening/elfNight.js";

const NIGHT_POMPOM = "#E9ECFF";   // for an elf without its own colour

// The pompom at the hat's tip: paper by day, a small fairy light in the elf's own colour at night.
export function drawPompom(tip, look) {
  if (look.pompom === false) return;
  const glow = elfNight.amount;
  context.save();
  context.shadowColor = look.nightPompom ?? NIGHT_POMPOM;
  context.shadowBlur = ELF_NIGHT.pompomGlowPixels * glow;
  drawInkCircle({ x: tip.x, y: tip.y - ELF.pompomRadius * 0.6 }, ELF.pompomRadius, mixHex(PUPPET_PALETTE.paper, look.nightPompom ?? NIGHT_POMPOM, glow));
  context.restore();
}

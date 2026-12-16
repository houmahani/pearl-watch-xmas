import { STAR } from "../config/pearls.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { view } from "../world/view.js";
import { eveningLight } from "../evening/eveningLight.js";
import { finale, topTipCell } from "../crew/finale.js";
import { elfScale } from "../crew/updateElf.js";
import { star } from "./star.js";
import { offeredStarPosition } from "./offerStar.js";
import { drawCatchRing } from "../play/drawCatchRing.js";

const POINTS = 5;
const INNER = 0.45;   // inner corners, × its radius
const RAYS = 10;

function traceStar(x, y, radius) {
  context.beginPath();
  for (let corner = 0; corner < POINTS * 2; corner++) {
    const angle = -Math.PI / 2 + corner * Math.PI / POINTS;
    const length = corner % 2 === 0 ? radius : radius * INNER;
    context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
  }
  context.closePath();
}

// The star: a faint dotted outline waiting at the tip, in an elf's hand on the way up, then shining with fine turning rays.
export function drawStar(seconds) {
  const unit = ELF.scale * view.scale;
  const tip = cellToScreen(topTipCell.x, topTipCell.y);
  const radius = STAR.radius * unit, night = eveningLight.glow.value;
  context.save();
  if (star.state !== "up") {
    context.globalAlpha = STAR.outline;
    context.strokeStyle = night > 0.5 ? STAR.colour : PUPPET_PALETTE.ink;
    context.lineWidth = ELF.lineWidth * 0.5 * unit;
    context.setLineDash([1.5 * unit, 2 * unit]);
    traceStar(tip.x, tip.y - radius * 0.6, radius);
    context.stroke();
  }
  context.restore();
  if (star.state === "carried" && finale.elf) drawCarriedStar(finale.elf, seconds);
  if (star.state === "up") drawShiningStar(tip.x, tip.y - radius * 0.6, radius, seconds, night);
  if (star.state === "tease" && sputter(seconds) > 0) drawShiningStar(tip.x, tip.y - radius * 0.6, radius, seconds, night, sputter(seconds));
}

// The star held out to the visitor, or flying up: drawn after the elves, so the one holding it never hides it.
export function drawStarInHand(seconds) {
  const radius = STAR.radius * ELF.scale * view.scale;
  if (star.state === "offered" && star.offeredAt !== null) {
    const held = offeredStarPosition();
    drawCatchRing(held.x, held.y, seconds, radius * 1.3);
    drawHeldStar(held.x, held.y, radius * 0.8, seconds);
  }
  if (star.state === "flying") drawHeldStar(star.x, star.y, radius, seconds);
}

// the teased star's light (0–1): it flickers on and off, weaker and weaker, then dies
function sputter(seconds) {
  const age = seconds - star.teasedAt, share = age / STAR.teaseSeconds;
  if (share >= 1) return 0;
  const on = Math.sin(age * 23) * Math.sin(age * 7.3) > -0.25;
  return (on ? 1 : 0.12) * (1 - share * share);
}

// alpha: the whole star's light (1, or less while it sputters)
function drawShiningStar(x, y, radius, seconds, night, alpha = 1) {
  const growing = Math.min(1, (seconds - star.placedAt) / 0.6);
  context.save();
  context.strokeStyle = STAR.colour;
  context.lineCap = "round";
  context.globalAlpha = (0.35 + night * 0.4) * alpha;
  context.lineWidth = ELF.lineWidth * 0.4 * ELF.scale * view.scale;
  for (let ray = 0; ray < RAYS; ray++) {
    const angle = seconds * STAR.raysTurn * Math.PI * 2 + ray / RAYS * Math.PI * 2;
    const length = radius * (ray % 2 === 0 ? 2.6 : 1.8) * growing;
    context.beginPath();
    context.moveTo(x + Math.cos(angle) * radius * 1.2, y + Math.sin(angle) * radius * 1.2);
    context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    context.stroke();
  }
  context.globalAlpha = alpha;
  context.shadowColor = STAR.colour;
  context.shadowBlur = STAR.glowPixels * (0.4 + night);
  context.fillStyle = STAR.colour;
  traceStar(x, y, radius * growing);
  context.fill();
  context.shadowBlur = 0;
  context.lineWidth = ELF.lineWidth * 0.6 * ELF.scale * view.scale * (1 - night);
  context.strokeStyle = PUPPET_PALETTE.ink;
  if (night < 1) context.stroke();
  context.restore();
}

// the star in the air, glowing, before it is up
function drawHeldStar(x, y, radius, seconds) {
  context.save();
  context.shadowColor = STAR.colour;
  context.shadowBlur = STAR.glowPixels * (0.8 + Math.sin(seconds * 3) * 0.2);
  context.fillStyle = STAR.colour;
  traceStar(x, y, radius);
  context.fill();
  context.restore();
}

function drawCarriedStar(elf, seconds) {
  const scale = elfScale(elf);
  const footY = elf.climb > 0 ? groundScreenY() - elf.climb * scale : elf.y;
  const x = elf.x + elf.facing * 5 * scale, y = footY - (ELF.legLength + ELF.bodyHeight) * scale;
  context.save();
  context.shadowColor = STAR.colour;
  context.shadowBlur = STAR.glowPixels * 0.5;
  context.fillStyle = STAR.colour;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = ELF.lineWidth * 0.5 * scale;
  traceStar(x, y + Math.sin(seconds * 4) * scale * 0.4, STAR.radius * 0.55 * scale);
  context.fill();
  context.stroke();
  context.restore();
}

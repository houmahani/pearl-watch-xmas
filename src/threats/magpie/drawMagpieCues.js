import { MAGPIE } from "../../config/magpies.js";
import { PUPPET_PALETTE } from "../../config/elf.js";
import { context } from "../../draw/overlay.js";
import { evening } from "../../evening/eveningClock.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { magpies } from "./magpies.js";

const AIM = MAGPIE.aim, MISS = MAGPIE.miss, HALO = MAGPIE.nightHalo;
const misses = [];   // where a tap only just missed: { x, y, at } (page seconds, as the hand counts them)
const now = () => performance.now() / 1000;

// At night a magpie gets a soft light round its lines, or it would vanish on the dark sky (a hidden one stays hidden).
export function lightMagpieAtNight(magpie) {
  if (evening.progress < HALO.from || magpie.variant.faint) return;
  context.shadowColor = HALO.colour;
  context.shadowBlur = HALO.blurPixels;
}

// While it eyes its pearl: a dotted line from it to the pearl and a ring pulsing round the pearl, so we see what it is after.
export function drawAim(seconds) {
  for (const magpie of magpies) {
    if (magpie.stage !== "eye" || magpie.variant.faint || magpie.variant.decoy) continue;
    const target = cellToScreen(magpie.target.cell.x, magpie.target.cell.y);
    const pulse = 0.5 + 0.5 * Math.sin(seconds * AIM.pulsePerSecond * Math.PI * 2);
    context.save();
    context.globalAlpha = AIM.alpha;
    context.strokeStyle = PUPPET_PALETTE.ink;
    lightMagpieAtNight(magpie);
    context.lineWidth = 1.2;
    context.setLineDash(AIM.dashPixels);
    context.beginPath();
    context.moveTo(magpie.x, magpie.y);
    context.lineTo(target.x, target.y);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    context.arc(target.x, target.y, AIM.ringPixels * (1 + pulse * 0.25), 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}

// A tap close to a magpie that missed it: a quick ring where the tap landed, so we know it was a miss, not a dead tap.
export function noteMiss(x, y) {
  const close = magpies.some((magpie) => magpie.stage !== "flee" && Math.hypot(magpie.x - x, magpie.y - y) < MAGPIE.tapRadius * MISS.missReach);
  if (close) misses.push({ x, y, at: now() });
}

export function drawMisses() {
  for (let missIndex = misses.length - 1; missIndex >= 0; missIndex--) {
    const miss = misses[missIndex], age = (now() - miss.at) / MISS.seconds;
    if (age > 1) { misses.splice(missIndex, 1); continue; }
    context.save();
    context.globalAlpha = 1 - age;
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.lineWidth = 1.5;
    context.setLineDash([3, 5]);
    context.beginPath();
    context.arc(miss.x, miss.y, MISS.ringPixels * (0.4 + age * 0.6), 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}

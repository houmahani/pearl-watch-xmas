import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { inPixels } from "../world/view.js";
import { context } from "../draw/overlay.js";
import { drawElf } from "../elf/drawElf.js";
import { TOSS, crew } from "./crew.js";
import { restPose } from "./idles.js";
import { elfScale } from "./updateElf.js";
const TOSSED_GRAIN_RADIUS = 2.6;   // px

// where the grain is between the two tossers: 0 = in the first elf's hands, 1 = in the second's
export function tossProgress(seconds) {
  const cycle = (seconds % TOSS.period) / TOSS.period;
  return cycle < 0.5 ? cycle * 2 : 2 - cycle * 2;
}
export const handHeight = (elf) => (ELF.legLength + ELF.bodyHeight * 0.9) * elfScale(elf);

export function drawPlayingElf(elf, elfSeconds, seconds, gaze) {
  const idle = elf.idle;
  if (!idle) { drawElf(elf.x, elf.y, restPose(elf), elfSeconds, { surprise: elf.surprise, reaction: elf.personality, gaze }); return; }
  if (idle.partner) ELF.facing = Math.sign(idle.partner.x - elf.x) || 1;
  if (idle.name === "toss") {
    const progress = tossProgress(seconds);
    const distanceToMe = idle.leader ? progress : 1 - progress;
    drawElf(elf.x, elf.y, "catch", elfSeconds, { reach: Math.max(0, 1 - distanceToMe * 2.2), surprise: elf.surprise, reaction: elf.personality, gaze });
    return;
  }
  if (idle.name === "admire") ELF.facing = Math.sign(innerWidth / 2 - elf.x) || 1;
  drawElf(elf.x, elf.y, idle.name, elfSeconds, { surprise: elf.surprise, reaction: elf.personality, gaze });
  if (idle.name === "juggle") drawJuggledGrains(elf, seconds);
  const scale = elfScale(elf);
  if (idle.name === "nap") drawSleepBubbles(elf, seconds, elf.x + ELF.facing * 6 * scale, elf.y - (ELF.bodyHeight + ELF.headRadius * 2) * scale);
  if (idle.name === "sleep") drawSleepBubbles(elf, seconds, elf.x - ELF.facing * (ELF.legLength + ELF.bodyHeight + ELF.headRadius) * scale, elf.y - 18 * scale);
}

export function drawJuggledGrains(elf, seconds) {
  const scale = elfScale(elf);
  const centreX = elf.x + ELF.facing * 7 * scale;
  const centreY = elf.y - (ELF.legLength + ELF.bodyHeight + 10) * scale;
  context.fillStyle = PUPPET_PALETTE.ink;
  for (let grainIndex = 0; grainIndex < 3; grainIndex++) {
    const angle = seconds * 6 + grainIndex * Math.PI * 2 / 3;
    context.beginPath();
    context.arc(centreX + Math.cos(angle) * 7 * scale, centreY - Math.abs(Math.sin(angle)) * 12 * scale, 2.2, 0, Math.PI * 2);
    context.fill();
  }
}

export function drawSleepBubbles(elf, seconds, headX, headY) {
  // little circles rise from the head, grow and fade
  const scale = elfScale(elf);
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = 1;
  for (let bubbleIndex = 0; bubbleIndex < 3; bubbleIndex++) {
    const rise = (seconds * 0.5 + bubbleIndex / 3) % 1;
    context.globalAlpha = 1 - rise;
    context.beginPath();
    context.arc(headX + rise * 14 * scale * ELF.facing, headY - rise * 26 * scale, (1 + rise * 2.5) * scale * 0.8, 0, Math.PI * 2);
    context.stroke();
  }
  context.globalAlpha = 1;
}

export function drawTossedGrain(seconds) {
  const leader = crew.find((elf) => elf.idle?.name === "toss" && elf.idle.leader);
  if (!leader) return;
  const first = leader, second = leader.idle.partner;
  const progress = tossProgress(seconds);
  const startY = first.y - handHeight(first), endY = second.y - handHeight(second);
  const grainX = first.x + (second.x - first.x) * progress;
  const grainY = startY + (endY - startY) * progress - Math.sin(progress * Math.PI) * inPixels(TOSS.height);
  context.beginPath();
  context.arc(grainX, grainY, inPixels(TOSSED_GRAIN_RADIUS), 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.ink;
  context.fill();
}

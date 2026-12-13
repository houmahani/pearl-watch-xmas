import { FOOTPRINTS } from "../config/snow.js";
import { context } from "../draw/overlay.js";
import { groundScreenY } from "../world/screenMapping.js";
import { crew } from "../crew/crew.js";
import { elfScale } from "../crew/updateElf.js";
import { eveningLight } from "../evening/eveningLight.js";
import { pseudoRandom } from "../helpers/math.js";

// The elves' footprints in the snow: a print every stride while they walk on the ground, left and right feet apart, slowly filling back in.
const prints = [];

export function leaveFootprints(seconds) {
  if (eveningLight.snowCover.value < FOOTPRINTS.fromCover) return;
  const ground = groundScreenY();
  for (const elf of crew) {
    const onGround = elf.climb <= 0 && Math.abs(elf.y - ground) < FOOTPRINTS.groundTolerance;
    const scale = elfScale(elf);
    if (!onGround) { elf.lastPrintX = null; continue; }
    if (elf.lastPrintX == null) { elf.lastPrintX = elf.x; continue; }
    if (Math.abs(elf.x - elf.lastPrintX) < FOOTPRINTS.stride * scale) continue;
    elf.printSide = -(elf.printSide ?? 1);
    const roll = pseudoRandom(elf.x * 0.37 + seconds);
    prints.push({ x: elf.x, y: ground + (elf.printSide * 0.5 + 0.7) * FOOTPRINTS.feetApart * scale, scale: scale * (1 + (roll - 0.5) * 2 * FOOTPRINTS.variety), tilt: (roll - 0.5) * 0.3, at: seconds });
    elf.lastPrintX = elf.x;
    if (prints.length > FOOTPRINTS.max) prints.shift();
  }
}

export function drawFootprints(seconds) {
  const night = eveningLight.glow.value;
  const cover = Math.min(1, eveningLight.snowCover.value / FOOTPRINTS.fromCover - 1);
  if (cover <= 0) return;
  const strength = (FOOTPRINTS.dayStrength * (1 - night) + FOOTPRINTS.nightStrength * night) * cover;
  for (const print of prints) {
    const fading = 1 - (seconds - print.at) / FOOTPRINTS.lifetime;
    if (fading <= 0) continue;
    const width = FOOTPRINTS.width * print.scale / 2, height = FOOTPRINTS.height * print.scale / 2;
    context.beginPath();
    context.ellipse(print.x, print.y, width, height, print.tilt, 0, Math.PI * 2);
    context.fillStyle = (night > 0.5 ? FOOTPRINTS.night : FOOTPRINTS.day).replace("A", (strength * fading).toFixed(3));
    context.fill();
    context.beginPath();
    context.ellipse(print.x, print.y + height * 0.6, width * 0.9, height * 0.5, print.tilt, 0, Math.PI);
    context.fillStyle = FOOTPRINTS.rim.replace("A", (FOOTPRINTS.rimStrength * night * fading * cover).toFixed(3));
    context.fill();
  }
}

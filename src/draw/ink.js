import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { pseudoRandom } from "../helpers/math.js";
import { context } from "./overlay.js";

export let boilFrame = 0;
export let strokeSeed = 0;

// the ink trembles at its own rhythm (boilRate frames per second), and each stroke gets its own seed
export function setBoilFrame(seconds) { boilFrame = Math.floor(seconds * ELF.boilRate); }
export function resetStrokeSeed() { strokeSeed = 0; }
export function wobble(point) {
  strokeSeed += 1;
  const amount = ELF.boilAmount;
  return {
    x: point.x + (pseudoRandom(strokeSeed * 7.1 + boilFrame * 13.3) - 0.5) * 2 * amount,
    y: point.y + (pseudoRandom(strokeSeed * 3.7 + boilFrame * 17.9) - 0.5) * 2 * amount,
  };
}

// A curve from start to end bending through "bend", thicker in the middle like a pen stroke.
export function drawTaperedCurve(start, bend, end, widthScale = 1) {
  const from = wobble(start), via = wobble(bend), to = wobble(end);
  const SEGMENTS = 10;
  let previous = from;
  for (let segmentIndex = 1; segmentIndex <= SEGMENTS; segmentIndex++) {
    const along = segmentIndex / SEGMENTS;
    const point = {
      x: (1 - along) ** 2 * from.x + 2 * (1 - along) * along * via.x + along ** 2 * to.x,
      y: (1 - along) ** 2 * from.y + 2 * (1 - along) * along * via.y + along ** 2 * to.y,
    };
    const middleAlong = (segmentIndex - 0.5) / SEGMENTS;
    context.lineWidth = ELF.lineWidth * widthScale * (0.45 + 0.55 * Math.sin(Math.PI * middleAlong));
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    previous = point;
  }
}

export function drawInkCircle(centre, radius, fill = PUPPET_PALETTE.paper) {
  const wobbled = wobble(centre);
  context.beginPath();
  context.ellipse(wobbled.x, wobbled.y, radius, radius * (0.96 + pseudoRandom(strokeSeed + boilFrame) * 0.06), 0, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = ELF.lineWidth;
  context.stroke();
}

export function drawDot(centre, radius) {
  context.beginPath();
  context.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.ink;
  context.fill();
}

// a small filled star, for star eyes and dizzy heads
export function drawStar(centre, radius, points = 5) {
  context.beginPath();
  for (let cornerIndex = 0; cornerIndex < points * 2; cornerIndex++) {
    const along = radius * (cornerIndex % 2 === 0 ? 1 : 0.45);
    const angle = -Math.PI / 2 + (cornerIndex * Math.PI) / points;
    context.lineTo(centre.x + Math.cos(angle) * along, centre.y + Math.sin(angle) * along);
  }
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.ink;
  context.fill();
}

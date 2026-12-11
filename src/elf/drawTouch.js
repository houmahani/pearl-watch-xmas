import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { lerp } from "../helpers/math.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

const FRECKLES = [[0.05, 0.25], [0.28, 0.3], [0.15, 0.45]];   // spots on the cheek, × head radius
const FRECKLE_RADIUS = 0.28;
const GLASSES_SHARE = 0.32;   // lens radius, × head radius

// The small thing that tells one elf from another, on its face: freckles or round glasses.
export function drawFaceTouch(touch, headCentre, gaze) {
  const radius = ELF.headRadius;
  if (touch === "freckles") {
    for (const [along, down] of FRECKLES) drawDot({ x: headCentre.x + along * radius, y: headCentre.y + down * radius }, FRECKLE_RADIUS);
  }
  if (touch === "glasses") {
    const lens = { x: headCentre.x + radius * 0.52 + gaze.x * 0.3, y: headCentre.y + gaze.y * 0.2 };
    context.lineWidth = ELF.lineWidth * 0.6;
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.beginPath();
    context.arc(lens.x, lens.y, radius * GLASSES_SHARE, 0, Math.PI * 2);
    context.stroke();
    drawTaperedCurve({ x: lens.x - radius * GLASSES_SHARE, y: lens.y }, { x: headCentre.x - radius * 0.1, y: lens.y - 0.3 }, { x: headCentre.x - radius * 0.35, y: lens.y + 0.2 }, 0.5);
  }
}

// ...or on its body: a scarf with a tail blowing back, a patch sewn on the smock.
export function drawBodyTouch(touch, neck, hip, seconds) {
  if (touch === "scarf") {
    const flutter = Math.sin(seconds * 3) * 0.8;
    const knot = { x: neck.x - 1, y: neck.y + 1 };
    drawTaperedCurve({ x: neck.x - 3.2, y: neck.y + 0.6 }, { x: neck.x, y: neck.y + 2.4 }, { x: neck.x + 3.2, y: neck.y + 0.6 }, 1.6);
    drawTaperedCurve(knot, { x: knot.x - 3, y: knot.y + 2 + flutter }, { x: knot.x - 5, y: knot.y + 5 - flutter }, 1.2);
  }
  if (touch === "patch") {
    const centre = { x: lerp(hip.x, neck.x, 0.3) + 1.5, y: lerp(hip.y, neck.y, 0.3) };
    context.lineWidth = ELF.lineWidth * 0.55;
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.setLineDash([0.6, 0.6]);
    context.strokeRect(centre.x - 1.4, centre.y - 1.4, 2.8, 2.8);
    context.setLineDash([]);
  }
}

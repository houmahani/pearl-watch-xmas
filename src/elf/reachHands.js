import { ELF } from "../config/elf.js";
import { fromAngle, lerp } from "../helpers/math.js";
import { mouthOf } from "./drawFace.js";
import { drawInkCircle } from "../draw/ink.js";
import { drawArmTo, drawLimb } from "./drawLimbs.js";

const PAW_RADIUS = 1.7;   // elf units: a hand held flat over the face

// Points of the body a hand can go to (elf units, in the elf's own frame); seen from the front, the face's points move to the middle.
export function bodyAnchors(hip, neck, headCentre, frontKnee, facingUs) {
  const radius = ELF.headRadius;
  const profile = {
    head: headCentre,
    mouth: mouthOf(headCentre),
    eye: { x: headCentre.x + radius * 0.5, y: headCentre.y + 0.3 },
    forehead: { x: headCentre.x + radius * 0.8, y: headCentre.y - radius * 0.45 },
    ground: { x: 0, y: 0 },
    chin: { x: headCentre.x + radius * 0.45, y: headCentre.y + radius * 1.05 },
    cheek: { x: headCentre.x + radius * 0.2, y: headCentre.y + radius * 0.95 },
    headTop: { x: headCentre.x + radius * 0.1, y: headCentre.y - radius * 0.95 },
    behindHead: { x: headCentre.x - radius * 0.7, y: headCentre.y - radius * 0.1 },
    chest: { x: neck.x + 2.5, y: neck.y + 4 },
    belly: { x: lerp(hip.x, neck.x, 0.35) + 3, y: lerp(hip.y, neck.y, 0.35) },
    hip: { x: hip.x + 2, y: hip.y },
    knee: frontKnee,
  };
  if (!facingUs) return profile;
  return {
    ...profile,
    mouth: { x: headCentre.x, y: headCentre.y + radius * 0.55 },
    eye: { x: headCentre.x + radius * 0.36, y: headCentre.y },
    chin: { x: headCentre.x, y: headCentre.y + radius * 1.05 },
    forehead: { x: headCentre.x + radius * 0.4, y: headCentre.y - radius * 0.45 },
    chest: { x: neck.x, y: neck.y + 4 },
    belly: { x: lerp(hip.x, neck.x, 0.35), y: lerp(hip.y, neck.y, 0.35) },
  };
}

// An arm: swung by its pose angles, or reaching for a body point ({ at, x, y, amount 0 → 1, paw }); bendSide −1 sends the elbow the other way.
export function drawArm(shoulder, angles, reach, anchors, bendSide = 1) {
  if (!reach || (reach.amount ?? 1) <= 0) return drawLimb(shoulder, angles, ELF.armLength, true);
  const anchor = anchors[reach.at];
  const target = { x: anchor.x + (reach.x ?? 0), y: anchor.y + (reach.y ?? 0) };
  const amount = reach.amount ?? 1;
  if (amount < 1) {
    const swung = fromAngle(fromAngle(shoulder, angles[0], ELF.armLength / 2), angles[0] + angles[1], ELF.armLength / 2);
    target.x = lerp(swung.x, target.x, amount);
    target.y = lerp(swung.y, target.y, amount);
  }
  const hand = drawArmTo(shoulder, target, ELF.armLength, bendSide);
  if (reach.paw && amount > 0.5) drawInkCircle(hand, PAW_RADIUS);
  return hand;
}

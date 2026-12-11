import { toRadians } from "../../helpers/math.js";

// Scratching its head, a "?" above it.
export function posePuzzled(pose, seconds) {
  pose.reach = { back: { at: "headTop", x: -2 + Math.sin(seconds * 12) * 0.8, y: 0.8 }, front: { at: "hip", x: 0.5, y: 0 } };
  pose.headTilt = toRadians(-4);
  pose.marks.question = 1;
}

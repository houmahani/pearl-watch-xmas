import { toRadians } from "../../helpers/math.js";

// A hand on the chin, the other across the belly, eyes up, thought bubbles rising.
export function poseThink(pose, seconds) {
  pose.reach = { front: { at: "chin", x: 0.3, y: 0.6 + Math.sin(seconds * 2) * 0.3 }, back: { at: "belly", x: 1.5, y: 0 } };
  pose.headTilt = toRadians(6);
  pose.gaze = { x: 0.3, y: -0.8 };
  pose.marks.thought = 1;
}

import { toRadians } from "../../helpers/math.js";
import { quiltTop } from "../drawBedding.js";

const BELLY_ABOVE_MIDDLE = 3;   // the "belly" anchor sits this far forward of the body's middle (reachHands.js)

// Tucked in on its back: a pillow, a quilt rising and falling, hands folded on top, knees a little bent.
export function poseSleep(pose, seconds) {
  const breath = Math.sin(seconds * 1.3);
  pose.lying = true;
  pose.bedding = { breath };
  pose.headTilt = toRadians(8);
  pose.frontLeg = [toRadians(16), toRadians(-30)];
  pose.backLeg = [toRadians(10), toRadians(-24)];
  const onQuilt = quiltTop(breath) - BELLY_ABOVE_MIDDLE;   // hands resting on the quilt
  pose.reach = { front: { at: "belly", x: onQuilt, y: -1.5 }, back: { at: "belly", x: onQuilt, y: 0.8 } };
  pose.hatSway = 0;
}

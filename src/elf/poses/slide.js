import { toRadians } from "../../helpers/math.js";

// Sliding down: hands and feet round the rails, hat flying up, a big grin.
export function poseSlide(pose, seconds) {
  pose.headTilt = toRadians(12);
  pose.hatSway = -0.3 + Math.sin(seconds * 8) * 0.06;
  pose.prop = "ladder";
  pose.ladderGrip = "slide";
  pose.face = { smile: 0.9, open: 0.4, lids: 0.2 };
}

import { toRadians } from "../../helpers/math.js";

const STRIDES_PER_SECOND = 1.9;

// Running forward: the swinging leg tucks its foot up behind, arms bent and pumping against the legs, leaning in, dust behind.
export function poseRun(pose, seconds) {
  const phase = seconds * STRIDES_PER_SECOND * Math.PI * 2;
  const legAt = (legPhase) => [toRadians(42 * Math.sin(legPhase)), toRadians(-15 - 85 * Math.max(0, Math.cos(legPhase)))];
  const armAt = (armPhase) => [toRadians(-45 * Math.sin(armPhase)), toRadians(85)];
  pose.frontLeg = legAt(phase);
  pose.backLeg = legAt(phase + Math.PI);
  pose.frontArm = armAt(phase);
  pose.backArm = armAt(phase + Math.PI);
  pose.hipLift = 0.6 + Math.abs(Math.sin(phase)) * 1.4;
  pose.bodyTilt = toRadians(-12);
  pose.headTilt = toRadians(4);
  pose.hatSway = 0.25;
  pose.marks.dust = true;
}

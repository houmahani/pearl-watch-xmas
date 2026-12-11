import { toRadians } from "../../helpers/math.js";

const TALK_RATE = 9;   // mouth openings per second while it speaks

// Talking: the mouth moves in bursts, a hand explains, a little speech bubble.
export function poseChat(pose, seconds) {
  const speaking = Math.sin(seconds * 1.3) > -0.3;
  const mouth = Math.abs(Math.sin(seconds * TALK_RATE));
  const gesture = Math.max(0, Math.sin(seconds * 2.3));
  pose.face = { open: speaking ? 0.3 + mouth * 0.45 : 0, smile: 0.45 };
  pose.marks.speech = speaking ? 1 : 0;
  pose.frontArm = [toRadians(55 + gesture * 40), toRadians(-55 + gesture * 10)];
  pose.backArm = [toRadians(-8), toRadians(12)];
  pose.headTilt = toRadians(Math.sin(seconds * 3) * 5);
  pose.hipLift = Math.abs(Math.sin(seconds * 3)) * 0.4;
}

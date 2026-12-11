import { toRadians } from "../../helpers/math.js";

// Climbing: hands and feet take the rungs one after the other (ladderGrip.js); the body sways a little.
export function poseClimb(pose, seconds) {
  pose.climbHeight = (seconds * 5) % 30;
  pose.bodyTilt = toRadians(Math.sin(seconds * 3) * 3);
  pose.headTilt = toRadians(10);
  pose.prop = "ladder";
  pose.ladderGrip = "climb";
}

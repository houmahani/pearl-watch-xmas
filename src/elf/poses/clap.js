import { toRadians } from "../../helpers/math.js";

const SNAP_BELOW = 0.18;   // hands this close (0 → 1 apart) make the clap's snap show

// Hands meeting in front of the chest, a little snap drawn where they touch.
export function poseClap(pose, seconds, clapsPerSecond) {
  const apart = (Math.sin(seconds * clapsPerSecond * Math.PI * 2) + 1) / 2;
  const meet = { x: 5.5, y: 1 };
  pose.reach = {
    front: { at: "chest", x: meet.x + apart * 2.5, y: meet.y - apart * 2.5 },
    back: { at: "chest", x: meet.x - 0.6, y: meet.y + apart * 0.8 },
  };
  pose.marks.clapAt = { at: "chest", x: meet.x + 0.8, y: meet.y - 0.8, strength: Math.max(0, 1 - apart / SNAP_BELOW) };
  pose.headTilt = toRadians(-4);
  pose.hipLift = clapsPerSecond > 1 ? Math.abs(Math.sin(seconds * clapsPerSecond * Math.PI)) * 1.2 : 0;
}

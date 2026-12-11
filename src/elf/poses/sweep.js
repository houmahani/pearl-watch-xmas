import { toRadians } from "../../helpers/math.js";

const HANDLE = { x: -4, y: -27 };   // elf units from the bristles to the top of the handle

// Sweeping the ground with a broom, side to side.
export function poseSweep(pose, seconds) {
  const sweep = Math.sin(seconds * 3);
  const bottom = { x: 13 + sweep * 3, y: -1.5 };
  const top = { x: bottom.x + HANDLE.x, y: bottom.y + HANDLE.y };
  const along = (share) => ({ at: "ground", x: top.x + (bottom.x - top.x) * share, y: top.y + (bottom.y - top.y) * share });
  pose.broom = { top, bottom };
  pose.reach = { back: along(0.15), front: along(0.42) };
  pose.bodyTilt = toRadians(-8);
  pose.headTilt = toRadians(-10);
  pose.frontLeg = [toRadians(14), toRadians(4)];
  pose.backLeg = [toRadians(-12), toRadians(6)];
  pose.marks.dust = sweep > 0.3;
}

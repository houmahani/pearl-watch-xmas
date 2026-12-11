import { toRadians } from "../../helpers/math.js";

const KNEE_UP_FOOT = { x: -6.2, y: -3 };   // the bent leg's foot flat on the ground (elf units, in the lying elf's own frame)

// Lying on its back watching the clouds go by: hands behind the head, one knee up, the other leg crossed over it, its foot bobbing.
export function poseLie(pose, seconds) {
  const bob = Math.sin(seconds * 1.6);
  pose.lying = true;
  pose.headTilt = toRadians(6);
  pose.feet = { back: KNEE_UP_FOOT };
  pose.frontLeg = [toRadians(62), toRadians(-48 + bob * 10)];
  pose.reach = { front: { at: "behindHead", x: 0.5, y: -1, behindHead: true }, back: { at: "behindHead", x: -0.5, y: 1 } };
  pose.gaze = { x: 1, y: -0.2 };   // up at the sky
  pose.hatSway = 0;
  pose.marks.clouds = true;
}

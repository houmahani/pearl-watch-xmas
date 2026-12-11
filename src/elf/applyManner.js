import { toRadians } from "../helpers/math.js";

// poses where the elf stands on its own feet, so its posture shows
const STANDING_POSES = new Set(["idle", "walk", "carry", "paint", "hold", "stare", "shoo", "wave", "call", "cheer", "clap", "slowClap",
  "admire", "juggle", "chat", "catch", "throw", "stretch", "yawn", "tossUp", "point", "shrug", "puzzled", "laugh", "cry", "shiver",
  "dance", "salute", "sweep", "think", "blowKiss", "peekaboo", "sneeze", "facepalm"]);
const WALKS = new Set(["walk", "carry"]);
const ARM_STYLE_POSES = new Set(["idle", "walk"]);
const STEP_RATE = 6;      // the walk's step rhythm (poses.js)
const WOBBLE_RATE = 2.3;
const BALANCE_RATE = 3.1;

// The same pose, played in the elf's own manner: its posture, spring, stride and what its arms do.
export function applyManner(pose, poseName, seconds, manner) {
  if (!STANDING_POSES.has(poseName)) return;
  pose.bodyTilt -= toRadians(manner.lean + manner.wobble * Math.sin(seconds * WOBBLE_RATE));   // a positive tilt leans back
  pose.headTilt += toRadians(manner.headTilt);
  if (WALKS.has(poseName)) {
    pose.hipLift += manner.bounce * Math.abs(Math.sin(seconds * STEP_RATE));
    pose.frontLeg = pose.frontLeg.map((angle) => angle * manner.stride);
    pose.backLeg = pose.backLeg.map((angle) => angle * manner.stride);
  }
  if (ARM_STYLE_POSES.has(poseName) && !pose.prop) placeArms(pose, seconds, manner);
}

function placeArms(pose, seconds, manner) {
  if (manner.arms === "swing") {
    pose.frontArm = [pose.frontArm[0] * manner.stride, pose.frontArm[1]];
    pose.backArm = [pose.backArm[0] * manner.stride, pose.backArm[1]];
  }
  if (manner.arms === "dangle") {
    const sway = Math.sin(seconds * 1.2) * 3;
    pose.frontArm = [toRadians(4 + sway), toRadians(2)];
    pose.backArm = [toRadians(-2 + sway), toRadians(2)];
  }
  if (manner.arms === "checklist") {
    // reading a checklist held up in front, the other hand ticking it with a finger
    pose.reach = { front: { at: "chest", x: 5, y: 3 }, back: { at: "chest", x: 6.5, y: 0.5 + Math.sin(seconds * 3) * 0.6 } };
    pose.prop = "sheet";
    pose.gaze = { x: 0.4, y: 0.7 };
  }
  if (manner.arms === "balance") {
    const teeter = Math.sin(seconds * BALANCE_RATE) * 12;
    pose.frontArm = [toRadians(42 + teeter), toRadians(-22)];
    pose.backArm = [toRadians(-48 + teeter), toRadians(24)];
  }
}

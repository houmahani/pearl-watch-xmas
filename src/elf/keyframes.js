import { lerp, toRadians } from "../helpers/math.js";

const ease = (amount) => amount * amount * (3 - 2 * amount);
const ANGLES = new Set(["bodyTilt", "headTilt"]);
const LIMBS = new Set(["frontArm", "backArm", "frontLeg", "backLeg"]);

function blend(from, to, amount) {
  if (Array.isArray(from)) return from.map((value, index) => lerp(value, to[index], amount));
  if (typeof from === "object") return Object.fromEntries(Object.keys(from).map((key) => [key, blend(from[key], to[key], amount)]));
  return lerp(from, to, amount);
}

// The values at one moment of a looping little story: frames [{ at: 0 … 1, ...values }], eased from one to the next.
export function playKeyframes(frames, phase) {
  const nextIndex = Math.max(1, frames.findIndex((frame) => frame.at > phase));
  const previous = frames[nextIndex - 1], next = frames[nextIndex];
  const amount = ease(Math.min(1, (phase - previous.at) / (next.at - previous.at)));
  return blend(previous, next, amount);
}

// Puts a frame's body values (degrees in the frame) onto the pose.
export function setPoseFromFrame(pose, frame) {
  for (const [key, value] of Object.entries(frame)) {
    if (ANGLES.has(key)) pose[key] = toRadians(value);
    else if (LIMBS.has(key)) pose[key] = value.map(toRadians);
    else if (key === "hipLift" || key === "hatSway") pose[key] = value;
  }
}

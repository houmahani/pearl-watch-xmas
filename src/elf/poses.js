import { ELF } from "../config/elf.js";
import { lerp, toRadians } from "../helpers/math.js";
import { STORY_POSES } from "./storyPoses.js";

// thigh / shin and upper arm / forearm, plus how high the hips are and extras.
export function computePose(poseName, seconds, extra = {}) {
  const step = seconds * 6;
  const pose = {
    hipLift: 0, bodyTilt: 0, headTilt: 0, hatSway: Math.sin(seconds * 2) * 0.05,
    backLeg: [0, 0], frontLeg: [0, 0], backArm: [toRadians(-8), toRadians(10)], frontArm: [toRadians(8), toRadians(10)],
    prop: null, climbHeight: 0, ball: null, reach: null, face: null, marks: {},
  };
  STORY_POSES[poseName]?.(pose, seconds, extra);
  if (poseName === "idle") {
    pose.hipLift = Math.sin(seconds * 2) * 0.4;
    pose.backArm = [toRadians(-6 + Math.sin(seconds * 2) * 3), toRadians(12)];
    pose.frontArm = [toRadians(6 - Math.sin(seconds * 2) * 3), toRadians(12)];
  }
  if (poseName === "walk" || poseName === "carry") {
    const swing = Math.sin(step);
    pose.hipLift = Math.abs(Math.cos(step)) * 1.4;
    pose.bodyTilt = toRadians(4);
    pose.frontLeg = [toRadians(28 * swing), toRadians(Math.max(0, -swing) * 40)];
    pose.backLeg = [toRadians(-28 * swing), toRadians(Math.max(0, swing) * 40)];
    pose.frontArm = [toRadians(-24 * swing), toRadians(20)];
    pose.backArm = [toRadians(24 * swing), toRadians(20)];
    pose.hatSway = -swing * 0.12;
    if (poseName === "carry") {
      pose.frontArm = [toRadians(70), toRadians(-20)];
      pose.backArm = [toRadians(62), toRadians(-14)];
      pose.prop = "bowl";
    }
  }
  if (poseName === "paint") {
    const brushing = Math.sin(seconds * 5);
    pose.bodyTilt = toRadians(6);
    pose.frontLeg = [toRadians(14), toRadians(6)];
    pose.backLeg = [toRadians(-10), toRadians(4)];
    pose.frontArm = [toRadians(118 + brushing * 14), toRadians(-30 + brushing * 10)];
    pose.backArm = [toRadians(-10), toRadians(18)];
    pose.headTilt = toRadians(-8);
    pose.hatSway = brushing * 0.08;
    pose.prop = "brush";
  }
  if (poseName === "hold") {
    // both hands on the ladder's rails, legs braced, looking up at the climber
    const effort = Math.sin(seconds * 9);
    pose.bodyTilt = toRadians(10);
    pose.headTilt = toRadians(-22);
    pose.frontLeg = [toRadians(20), toRadians(10)];
    pose.backLeg = [toRadians(-24), toRadians(6)];
    pose.frontArm = [toRadians(96 + effort * 2), toRadians(-18)];
    pose.backArm = [toRadians(84 + effort * 2), toRadians(-12)];
    pose.hipLift = effort * 0.3;
  }
  if (poseName === "tossUp") {
    // seconds count from the start of the toss: crouch with the bowl, then both arms swing up
    const released = seconds > extra.release;
    pose.prop = released ? null : "bowl";
    pose.frontArm = released ? [toRadians(158), toRadians(-8)] : [toRadians(40), toRadians(-30)];
    pose.backArm = released ? [toRadians(146), toRadians(-6)] : [toRadians(32), toRadians(-24)];
    pose.bodyTilt = toRadians(released ? -6 : 10);
    pose.headTilt = toRadians(-24);
    pose.hipLift = released ? 1.5 : -1.5;
    pose.frontLeg = [toRadians(16), toRadians(released ? 2 : 22)];
    pose.backLeg = [toRadians(-16), toRadians(released ? 2 : 22)];
  }
  if (poseName === "sit") {
    pose.hipLift = -ELF.legLength + 1.5;
    pose.bodyTilt = toRadians(-6 + Math.sin(seconds * 1.5) * 2);
    pose.frontLeg = [toRadians(84), toRadians(-28)];
    pose.backLeg = [toRadians(78), toRadians(-34)];
    pose.frontArm = [toRadians(48), toRadians(-10)];
    pose.backArm = [toRadians(40), toRadians(-6)];
    pose.headTilt = toRadians(Math.sin(seconds * 1.5) * 6);
  }
  if (poseName === "catch") {
    // arms reach up and forward as the grain comes in (extra.reach goes 0 → 1)
    const reach = extra.reach ?? 0;
    pose.frontArm = [toRadians(95 + reach * 55), toRadians(-25 + reach * 10)];
    pose.backArm = [toRadians(75 + reach * 45), toRadians(-15)];
    pose.bodyTilt = toRadians(-reach * 8);
    pose.headTilt = toRadians(-6 - reach * 10);
    pose.hipLift = Math.sin(seconds * 2) * 0.3 + reach * 1.2;
    pose.frontLeg = [toRadians(6), toRadians(2)];
    pose.backLeg = [toRadians(-6), toRadians(2)];
  }
  if (poseName === "call") {
    // whistling: fingers to the lips, the other arm waving wide above the head, up on its toes
    const wave = Math.sin(seconds * 7);
    pose.reach = { front: { at: "mouth", x: 0.4, y: 0.6 } };
    pose.marks.whistle = true;
    pose.backArm = [toRadians(-118 + wave * 22), toRadians(-20 + wave * 14)];
    pose.headTilt = toRadians(6);
    pose.bodyTilt = toRadians(5);
    pose.hipLift = 1.2 + Math.abs(wave) * 0.6;
    pose.frontLeg = [toRadians(8), toRadians(0)];
    pose.backLeg = [toRadians(-8), toRadians(0)];
    pose.hatSway = wave * 0.06;
  }
  if (poseName === "juggle") {
    const toss = Math.sin(seconds * 9);
    pose.frontArm = [toRadians(70 + toss * 18), toRadians(-35)];
    pose.backArm = [toRadians(70 - toss * 18), toRadians(-35)];
    pose.headTilt = toRadians(-16);
    pose.hipLift = Math.abs(toss) * 0.5;
  }
  if (poseName === "cheer") {
    // jumping with both arms up
    const bounce = Math.abs(Math.sin(seconds * 9));
    pose.hipLift = bounce * 4;
    // arms open in a V so they don't hide behind the head
    pose.frontArm = [toRadians(140 + Math.sin(seconds * 9) * 8), toRadians(-20)];
    pose.backArm = [toRadians(-140 - Math.sin(seconds * 9) * 8), toRadians(20)];
    pose.frontLeg = [toRadians(10 - bounce * 12), toRadians(bounce * 20)];
    pose.backLeg = [toRadians(-10 + bounce * 12), toRadians(bounce * 20)];
    pose.headTilt = toRadians(-10);
    pose.hatSway = -0.2 + Math.sin(seconds * 9) * 0.1;
  }
  if (poseName === "wave") {
    // waving goodbye
    pose.frontArm = [toRadians(150 + Math.sin(seconds * 10) * 22), toRadians(-20)];
    pose.backArm = [toRadians(-10), toRadians(12)];
    pose.headTilt = toRadians(-6);
    pose.hipLift = Math.abs(Math.sin(seconds * 5)) * 0.8;
  }
  if (poseName === "dangle") {
    // sitting on a ledge: hips on the edge, legs hanging over it and swinging
    const swing = Math.sin(seconds * 2.4);
    pose.hipLift = -ELF.legLength;
    pose.bodyTilt = toRadians(-6);
    pose.frontLeg = [toRadians(80), toRadians(-75 + swing * 22)];
    pose.backLeg = [toRadians(74), toRadians(-75 - swing * 22)];
    pose.frontArm = [toRadians(28), toRadians(8)];
    pose.backArm = [toRadians(20), toRadians(10)];
    pose.headTilt = toRadians(Math.sin(seconds * 0.9) * 6);
    pose.hatSway = Math.sin(seconds * 1.2) * 0.1;
  }
  if (poseName === "throw") {
    const cycle = (seconds * 0.6) % 1;          // wind up, throw, wait, catch
    const windUp = Math.sin(Math.min(cycle / 0.25, 1) * Math.PI);
    const thrown = cycle > 0.25;
    pose.frontArm = thrown ? [toRadians(lerp(160, 120, Math.min((cycle - 0.25) / 0.1, 1))), toRadians(-10)] : [toRadians(-40 - windUp * 30), toRadians(30)];
    pose.backArm = [toRadians(20), toRadians(14)];
    pose.bodyTilt = toRadians(thrown ? 8 : -8 * windUp);
    pose.frontLeg = [toRadians(16), toRadians(4)];
    pose.backLeg = [toRadians(-14), toRadians(6)];
    pose.headTilt = toRadians(thrown ? -14 : 0);
    if (thrown) {
      const flight = (cycle - 0.25) / 0.75;
      pose.ball = { forward: flight * 70, up: Math.sin(flight * Math.PI) * 55 + 8 };
    }
  }
  return pose;
}

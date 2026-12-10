import { ELF } from "../config/elf.js";
import { lerp, toRadians } from "../helpers/math.js";

// thigh / shin and upper arm / forearm, plus how high the hips are and extras.
export function computePose(poseName, seconds, extra = {}) {
  const step = seconds * 6;
  const pose = {
    hipLift: 0, bodyTilt: 0, headTilt: 0, hatSway: Math.sin(seconds * 2) * 0.05,
    backLeg: [0, 0], frontLeg: [0, 0], backArm: [toRadians(-8), toRadians(10)], frontArm: [toRadians(8), toRadians(10)],
    prop: null, climbHeight: 0, ball: null,
  };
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
  if (poseName === "hop") {
    // extra.hop goes 0 → 1 over one hop: crouch, legs tucked in the air, land
    const air = Math.sin((extra.hop ?? 0.5) * Math.PI);
    pose.hipLift = air * 2 - (1 - air) * 1.2;
    pose.bodyTilt = toRadians(6 - air * 10);
    pose.frontLeg = [toRadians(20 + air * 35), toRadians(10 + air * 55)];
    pose.backLeg = [toRadians(-14 + air * 20), toRadians(10 + air * 60)];
    pose.frontArm = extra.carrying ? [toRadians(70), toRadians(-20)] : [toRadians(40 + air * 70), toRadians(-10)];
    pose.backArm = extra.carrying ? [toRadians(62), toRadians(-14)] : [toRadians(-30 - air * 40), toRadians(10)];
    pose.prop = extra.carrying ? "bowl" : null;
    pose.headTilt = toRadians(-6);
  }
  if (poseName === "climb") {
    const reach = Math.sin(step * 0.5);
    pose.climbHeight = (seconds * 5) % 30;
    pose.frontArm = [toRadians(150 + reach * 18), toRadians(-14)];
    pose.backArm = [toRadians(150 - reach * 18), toRadians(-14)];
    pose.frontLeg = [toRadians(40 + reach * 30), toRadians(-70 - reach * 20)];
    pose.backLeg = [toRadians(40 - reach * 30), toRadians(-70 + reach * 20)];
    pose.prop = "ladder";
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
    // one hand cupped at the mouth, the other arm waving above the head
    pose.frontArm = [toRadians(150), toRadians(-115)];
    pose.backArm = [toRadians(-165 + Math.sin(seconds * 14) * 18), toRadians(-10)];
    pose.headTilt = toRadians(-14);
    pose.bodyTilt = toRadians(-6);
    pose.hatSway = Math.sin(seconds * 14) * 0.08;
  }
  if (poseName === "sleep") {
    // lying on his back: one knee up, hands on the belly, slow breathing
    const breath = Math.sin(seconds * 1.3);
    pose.lying = true;
    pose.hipLift = 0;
    pose.bodyTilt = toRadians(breath * 1.5);
    pose.frontLeg = [toRadians(55), toRadians(-95)];
    pose.backLeg = [toRadians(4), toRadians(0)];
    pose.frontArm = [toRadians(60), toRadians(70 + breath * 4)];
    pose.backArm = [toRadians(-20), toRadians(30)];
    pose.headTilt = toRadians(-8);
    pose.hatSway = -0.7;   // the hat flops up onto the ground, not into it
  }
  if (poseName === "stretch") {
    const reach = (Math.sin(seconds * 1.6) + 1) / 2;
    pose.frontArm = [toRadians(120 + reach * 50), toRadians(-10)];
    pose.backArm = [toRadians(-120 - reach * 50), toRadians(10)];
    pose.bodyTilt = toRadians(-reach * 8);
    pose.headTilt = toRadians(-reach * 14);
    pose.hipLift = reach * 1.5;
  }
  if (poseName === "yawn") {
    const yawnAmount = Math.max(0, Math.sin(seconds * 0.9));
    pose.frontArm = [toRadians(lerp(10, 150, yawnAmount)), toRadians(lerp(10, -115, yawnAmount))];
    pose.backArm = [toRadians(-10 - yawnAmount * 30), toRadians(15)];
    pose.headTilt = toRadians(-yawnAmount * 18);
    pose.bodyTilt = toRadians(-yawnAmount * 5);
  }
  if (poseName === "admire") {
    // hands on hips, looking up at the tree
    pose.frontArm = [toRadians(35), toRadians(-110)];
    pose.backArm = [toRadians(-35), toRadians(110)];
    pose.headTilt = toRadians(-20 + Math.sin(seconds * 1.2) * 3);
    pose.bodyTilt = toRadians(-4);
    pose.frontLeg = [toRadians(10), toRadians(0)];
    pose.backLeg = [toRadians(-10), toRadians(0)];
  }
  if (poseName === "juggle") {
    const toss = Math.sin(seconds * 9);
    pose.frontArm = [toRadians(70 + toss * 18), toRadians(-35)];
    pose.backArm = [toRadians(70 - toss * 18), toRadians(-35)];
    pose.headTilt = toRadians(-16);
    pose.hipLift = Math.abs(toss) * 0.5;
  }
  if (poseName === "nap") {
    // sitting, chin on the chest, slow breathing
    pose.hipLift = -ELF.legLength + 1.5;
    pose.bodyTilt = toRadians(10 + Math.sin(seconds * 1.1) * 2);
    pose.frontLeg = [toRadians(84), toRadians(-28)];
    pose.backLeg = [toRadians(78), toRadians(-34)];
    pose.frontArm = [toRadians(20), toRadians(10)];
    pose.backArm = [toRadians(14), toRadians(10)];
    pose.headTilt = toRadians(24 + Math.sin(seconds * 1.1) * 3);
    pose.hatSway = 0.3;
  }
  if (poseName === "chat") {
    const nod = Math.sin(seconds * 3);
    pose.headTilt = toRadians(nod * 6);
    pose.frontArm = [toRadians(45 + Math.max(0, Math.sin(seconds * 2.3)) * 40), toRadians(-30)];
    pose.backArm = [toRadians(-8), toRadians(12)];
    pose.hipLift = Math.abs(nod) * 0.5;
  }
  if (poseName === "trip") {
    // stumbling forward, arms flung out
    pose.bodyTilt = toRadians(40);
    pose.headTilt = toRadians(10);
    pose.frontArm = [toRadians(120), toRadians(-10)];
    pose.backArm = [toRadians(95), toRadians(-5)];
    pose.frontLeg = [toRadians(-30), toRadians(20)];
    pose.backLeg = [toRadians(-55), toRadians(30)];
    pose.hipLift = -2;
    pose.hatSway = 0.4;
  }
  if (poseName === "slide") {
    // sliding down the ladder, arms up, legs together
    pose.frontArm = [toRadians(165), toRadians(-5)];
    pose.backArm = [toRadians(-165), toRadians(5)];
    pose.frontLeg = [toRadians(8), toRadians(0)];
    pose.backLeg = [toRadians(-4), toRadians(0)];
    pose.hatSway = -0.3;
    pose.prop = "ladder";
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
  if (poseName === "clap" || poseName === "slowClap") {
    // hands meet in front of the chest
    const speed = poseName === "clap" ? 14 : 5;
    const open = (Math.sin(seconds * speed) + 1) / 2;
    pose.frontArm = [toRadians(80), toRadians(-60 + open * 35)];
    pose.backArm = [toRadians(75), toRadians(-55 + open * 35)];
    pose.headTilt = toRadians(-8 + Math.sin(seconds * speed) * 3);
    pose.hipLift = poseName === "clap" ? Math.abs(Math.sin(seconds * 7)) * 1.5 : 0;
  }
  if (poseName === "stare") {
    // still, hands on hips, eyes on the top of the tree
    pose.frontArm = [toRadians(35), toRadians(-110)];
    pose.backArm = [toRadians(-35), toRadians(110)];
    pose.headTilt = toRadians(-32);
    pose.bodyTilt = toRadians(-6);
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
  if (poseName === "lie") {
    // lying on its back, hands behind the head, one leg crossed and swinging
    pose.hipLift = -ELF.legLength + 1.2;
    pose.bodyTilt = toRadians(-78 + Math.sin(seconds * 0.8) * 1.5);
    pose.headTilt = toRadians(-8);
    pose.frontLeg = [toRadians(80), toRadians(-6 + Math.sin(seconds * 1.6) * 14)];
    pose.backLeg = [toRadians(70), toRadians(-40)];
    pose.frontArm = [toRadians(-150), toRadians(-60)];
    pose.backArm = [toRadians(-140), toRadians(-70)];
    pose.hatSway = 0.25;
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

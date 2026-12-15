import { ELF } from "../config/elf.js";
import { fromAngle, lerp } from "../helpers/math.js";
import { drawDot } from "../draw/ink.js";
import { drawLegTo, drawLimb } from "./drawLimbs.js";
import { drawHead } from "./drawHead.js";
import { drawTunic } from "./drawTunic.js";
import { drawBroom, drawHeldProp } from "./drawProps.js";
import { drawBodyTouch } from "./drawTouch.js";
import { drawPillow, drawQuilt } from "./drawBedding.js";
import { bodyAnchors, drawArm } from "./reachHands.js";
import { drawMarks } from "./drawMarks.js";
import { gripLadder, LADDER_STANCE_X } from "./ladderGrip.js";
import { drawCrossedArms } from "./drawCrossedArms.js";

const SHOULDER_SHARE = 0.85;   // where the arms join, from the hips up to the neck
const HIP_SPREAD = 1.4;        // elf units between the hips and each leg
const SHOULDER_SPREAD = 1;
const FRONT_SHOULDER_SPREAD = 3.2;   // seen from the front, the shoulders stand apart

const drawLeg = (root, angles, foot, footSide) => (foot ? drawLegTo(root, foot, ELF.legLength, footSide) : drawLimb(root, angles, ELF.legLength, false, footSide));

// The elf itself, back to front: back leg and arm, smock, front leg, head, front arm, then its marks and what it holds.
export function drawBody(pose, look, face, { onLadder, climbOffset, seconds, gaze, surprise }) {
  const hip = { x: onLadder ? LADDER_STANCE_X : 0, y: -ELF.legLength - pose.hipLift + climbOffset };
  const neck = fromAngle(hip, Math.PI + pose.bodyTilt, ELF.bodyHeight);
  const shoulder = { x: lerp(hip.x, neck.x, SHOULDER_SHARE), y: lerp(hip.y, neck.y, SHOULDER_SHARE) };
  const headCentre = fromAngle(neck, Math.PI + pose.bodyTilt + pose.headTilt, ELF.headRadius - 0.5);
  const backHip = { x: hip.x - HIP_SPREAD, y: hip.y }, frontHip = { x: hip.x + HIP_SPREAD, y: hip.y };
  const shoulderSpread = pose.facingUs ? FRONT_SHOULDER_SPREAD : SHOULDER_SPREAD;
  const backShoulder = { x: shoulder.x - shoulderSpread, y: shoulder.y }, frontShoulder = { x: shoulder.x + shoulderSpread, y: shoulder.y };
  const anchors = bodyAnchors(hip, neck, headCentre, fromAngle(frontHip, pose.frontLeg[0], ELF.legLength / 2), pose.facingUs || pose.headFacingUs);
  const grip = onLadder ? gripLadder(pose, hip, shoulder) : { reach: {}, feet: {} };
  const reach = { ...grip.reach, ...pose.reach };
  const feet = { ...grip.feet, ...pose.feet };
  const tuckedIn = Boolean(pose.bedding);
  const overHead = (side) => reach[side] && !reach[side].behindHead && reach[side].at !== "ground";   // a hand at the face or chest goes over the head
  const frontArmLast = overHead("front");
  const backArmLast = pose.facingUs && overHead("back");
  const backArmInFront = pose.facingUs || tuckedIn;   // seen from the front, both arms are in front of the smock
  const drawBackArm = () => drawArm(backShoulder, pose.backArm, reach.back, anchors, pose.facingUs ? -1 : 1);
  const drawFrontArm = () => drawArm(frontShoulder, pose.frontArm, reach.front, anchors);

  if (tuckedIn) drawPillow(headCentre);
  drawLeg(backHip, pose.backLeg, feet.back, pose.facingUs ? -1 : 1);
  if (!backArmInFront && !pose.armsCrossed) drawBackArm();
  drawTunic(neck, hip);
  drawBodyTouch(look, neck, hip, seconds);
  drawLeg(frontHip, pose.frontLeg, feet.front, 1);
  if (tuckedIn) drawQuilt(neck, pose.bedding.breath);
  if (pose.broom) drawBroom(pose.broom);
  let frontHand = null;
  if (pose.armsCrossed) drawCrossedArms(backShoulder, frontShoulder);
  else {
    if (backArmInFront && !backArmLast) drawBackArm();
    if (!frontArmLast) frontHand = drawFrontArm();
  }
  drawHead(headCentre, pose, look, face, pose.gaze ?? gaze, surprise);
  if (backArmLast && !pose.armsCrossed) drawBackArm();
  if (frontArmLast && !pose.armsCrossed) frontHand = drawFrontArm();

  drawMarks(pose.marks, anchors, headCentre, hip, seconds);
  if (frontHand) drawHeldProp(pose.prop, frontHand, pose.bowl);
  if (pose.ball && frontHand) drawDot({ x: frontHand.x + pose.ball.forward, y: -pose.ball.up - 30 }, 1.8);
}

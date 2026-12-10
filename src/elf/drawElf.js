import { scene } from "../render/renderer.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { fromAngle, lerp, pseudoRandom, toRadians } from "../helpers/math.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawInkCircle, drawTaperedCurve, resetStrokeSeed } from "../draw/ink.js";
import { computePose } from "./poses.js";

export function drawLimb(root, [upperAngle, lowerAngle], length, isArm) {
  const half = length / 2;
  const joint = fromAngle(root, upperAngle, half);
  const tip = fromAngle(joint, upperAngle + lowerAngle, half);
  drawTaperedCurve(root, joint, tip);
  if (isArm) drawInkCircle(tip, 1.6, PUPPET_PALETTE.paper);
  else drawTaperedCurve(tip, { x: tip.x + 1.5, y: tip.y + 0.2 }, { x: tip.x + 3.2, y: tip.y }, 1.3);
  return tip;
}

// gasp shapes per personality: target arm angles [shoulder, elbow] in degrees
export const GASP_SHAPES = {
  eager:         { strength: 1,   frontArm: [150, -25], backArm: [-150, 25], headTilt: -6,  hatSway: -0.35, hipLift: 0, jump: 7 },
  perfectionist: { strength: 1,   frontArm: [40, 130],  backArm: [30, 135],  headTilt: 12,  hatSway: 0.2,   hipLift: 0, jump: 0 },   // hands to the cheeks
  clumsy:        { strength: 1,   frontArm: [-60, 10],  backArm: [-80, 10],  headTilt: -14, hatSway: 0.5,   hipLift: -ELF.legLength + 1.5, jump: 0, sitDown: true }, // falls on his bottom
  sleepy:        { strength: 0.35, frontArm: [20, 0],   backArm: [-10, 0],   headTilt: -12, hatSway: -0.1,  hipLift: 0, jump: 1 },   // barely lifts his head
};

export function drawElf(groundX, groundY, poseName, seconds, scene = {}) {
  const pose = computePose(poseName, seconds, scene);
  // surprise (0 → 1): each personality gasps differently
  const surprise = scene.surprise ?? 0;
  if (surprise > 0) {
    const gasp = GASP_SHAPES[scene.reaction] ?? GASP_SHAPES.eager;
    const amount = surprise * gasp.strength;
    pose.frontArm = [lerp(pose.frontArm[0], toRadians(gasp.frontArm[0]), amount), lerp(pose.frontArm[1], toRadians(gasp.frontArm[1]), amount)];
    pose.backArm = [lerp(pose.backArm[0], toRadians(gasp.backArm[0]), amount), lerp(pose.backArm[1], toRadians(gasp.backArm[1]), amount)];
    pose.headTilt = lerp(pose.headTilt, toRadians(gasp.headTilt), amount);
    pose.hatSway = lerp(pose.hatSway, gasp.hatSway, amount);
    pose.hipLift = lerp(pose.hipLift, gasp.hipLift, amount);
    if (gasp.sitDown) {
      pose.frontLeg = [lerp(pose.frontLeg[0], toRadians(84), amount), lerp(pose.frontLeg[1], toRadians(-28), amount)];
      pose.backLeg = [lerp(pose.backLeg[0], toRadians(78), amount), lerp(pose.backLeg[1], toRadians(-34), amount)];
    }
    groundY -= amount * gasp.jump * ELF.scale;
  }
  if (scene.climbHeight !== undefined) pose.climbHeight = scene.climbHeight;
  if (scene.prop !== undefined) pose.prop = scene.prop;
  const unit = ELF;
  resetStrokeSeed();

  context.save();
  context.translate(groundX, groundY);
  context.scale(unit.scale * unit.facing, unit.scale);
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineCap = "round";
  context.lineJoin = "round";

  if ((pose.prop === "ladder" || scene.ladderHeight) && !scene.ladderStandsAlone) drawLadder(scene.ladderHeight ?? 80);   // a shared ladder is drawn on its own
  // on its ladder: climbing it, or working up there with a brush in hand
  const onLadder = pose.prop === "ladder" || (scene.ladderHeight !== undefined && pose.climbHeight > 0);
  const climbOffset = onLadder ? -pose.climbHeight - 4 : 0;

  // shadow on the ground
  if (!onLadder) {
    const shadowLength = pose.lying ? 30 : 11;
    context.fillStyle = PUPPET_PALETTE.shadow;
    context.beginPath();
    context.ellipse(pose.lying ? -shadowLength * 0.8 : 0, 0.5, shadowLength, 2.2, 0, 0, Math.PI * 2);
    context.fill();
  }
  // lying down: lift by half the body width, then turn the whole elf onto his back
  if (pose.lying) {
    context.translate(0, -unit.bodyWidth / 2 - 1);
    context.rotate(-Math.PI / 2);
  }

  const hip = { x: onLadder ? -6 : 0, y: -unit.legLength - pose.hipLift + climbOffset };
  const neck = fromAngle(hip, Math.PI + pose.bodyTilt, unit.bodyHeight);
  const shoulder = { x: lerp(hip.x, neck.x, 0.85), y: lerp(hip.y, neck.y, 0.85) };

  // back limbs first, so the body covers them
  drawLimb({ x: hip.x - 2, y: hip.y }, pose.backLeg, unit.legLength, false);
  drawLimb({ x: shoulder.x - 1.5, y: shoulder.y }, pose.backArm, unit.armLength, true);

  // body: a soft bell shape
  const halfWidth = unit.bodyWidth / 2;
  const bodyLeft = { x: hip.x - halfWidth, y: hip.y + 1 };
  const bodyRight = { x: hip.x + halfWidth, y: hip.y + 1 };
  context.beginPath();
  context.moveTo(neck.x - 3, neck.y);
  context.quadraticCurveTo(bodyLeft.x + 1, lerp(neck.y, hip.y, 0.5), bodyLeft.x, bodyLeft.y);
  context.quadraticCurveTo(hip.x, hip.y + 3, bodyRight.x, bodyRight.y);
  context.quadraticCurveTo(bodyRight.x - 1, lerp(neck.y, hip.y, 0.5), neck.x + 3, neck.y);
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve({ x: neck.x - 3, y: neck.y }, { x: bodyLeft.x + 1, y: lerp(neck.y, hip.y, 0.5) }, bodyLeft);
  drawTaperedCurve(bodyLeft, { x: hip.x, y: hip.y + 3 }, bodyRight);
  drawTaperedCurve(bodyRight, { x: bodyRight.x - 1, y: lerp(neck.y, hip.y, 0.5) }, { x: neck.x + 3, y: neck.y });

  // front limbs
  drawLimb({ x: hip.x + 2, y: hip.y }, pose.frontLeg, unit.legLength, false);
  const frontHand = drawLimb({ x: shoulder.x + 1.5, y: shoulder.y }, pose.frontArm, unit.armLength, true);

  // head
  const headCentre = fromAngle(neck, Math.PI + pose.bodyTilt + pose.headTilt, unit.headRadius - 1);
  drawInkCircle(headCentre, unit.headRadius);
  const eyeSize = 0.8 + surprise * 0.7;
  const gaze = scene.gaze ?? { x: 0, y: 0 };   // eyes slide toward what the elf looks at
  drawDot({ x: headCentre.x + 3.2 + gaze.x, y: headCentre.y + 0.5 + gaze.y }, eyeSize);
  drawDot({ x: headCentre.x + 6.4 + gaze.x, y: headCentre.y + 0.3 + gaze.y }, eyeSize);

  // hat: a soft cone whose tip bends back and sways
  const hatAngle = pose.bodyTilt + pose.headTilt;
  const brimLeft = { x: headCentre.x - unit.headRadius - 0.5, y: headCentre.y - 2 };
  const brimRight = { x: headCentre.x + unit.headRadius + 0.5, y: headCentre.y - 3 };
  const tip = {
    x: headCentre.x - unit.hatHeight * (unit.hatLean + pose.hatSway) + Math.sin(hatAngle) * unit.hatHeight,
    y: headCentre.y - unit.hatHeight * (1 - unit.hatLean * 0.3),
  };
  context.beginPath();
  context.moveTo(brimLeft.x, brimLeft.y);
  context.quadraticCurveTo(headCentre.x - 2, tip.y + unit.hatHeight * 0.35, tip.x, tip.y);
  context.quadraticCurveTo(headCentre.x + 6, tip.y + unit.hatHeight * 0.5, brimRight.x, brimRight.y);
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve(brimLeft, { x: headCentre.x - 2, y: tip.y + unit.hatHeight * 0.35 }, tip);
  drawTaperedCurve(tip, { x: headCentre.x + 6, y: tip.y + unit.hatHeight * 0.5 }, brimRight);
  drawTaperedCurve(brimLeft, { x: headCentre.x, y: headCentre.y - 4.5 }, brimRight, 1.2);
  drawInkCircle(tip, 2.4, PUPPET_PALETTE.paper);

  // props held in the front hand
  if (pose.prop === "brush") {
    const brushTip = { x: frontHand.x + 9, y: frontHand.y - 6 };
    drawTaperedCurve(frontHand, { x: frontHand.x + 4.5, y: frontHand.y - 3.2 }, brushTip);
    drawDot(brushTip, 1.6);
  }
  if (pose.prop === "bowl") {
    const bowlCentre = { x: frontHand.x + 1, y: frontHand.y + 2 };
    drawTaperedCurve({ x: bowlCentre.x - 7, y: bowlCentre.y - 2 }, { x: bowlCentre.x, y: bowlCentre.y + 9 }, { x: bowlCentre.x + 7, y: bowlCentre.y - 2 });
    drawTaperedCurve({ x: bowlCentre.x - 7, y: bowlCentre.y - 2 }, bowlCentre, { x: bowlCentre.x + 7, y: bowlCentre.y - 2 }, 0.7);
    for (let speckIndex = 0; speckIndex < 9; speckIndex++) {
      drawDot({ x: bowlCentre.x - 5 + speckIndex * 1.2, y: bowlCentre.y - 2.5 - pseudoRandom(speckIndex) * 2.5 }, 0.8);
    }
  }
  if (pose.ball) drawDot({ x: frontHand.x + pose.ball.forward, y: -pose.ball.up - 30 }, 1.8);

  context.restore();
}

export function drawLadder(LADDER_HEIGHT) {
  drawTaperedCurve({ x: -2, y: 0 }, { x: -1.5, y: -LADDER_HEIGHT / 2 }, { x: -1, y: -LADDER_HEIGHT }, 0.9);
  drawTaperedCurve({ x: 10, y: 0 }, { x: 10.5, y: -LADDER_HEIGHT / 2 }, { x: 11, y: -LADDER_HEIGHT }, 0.9);
  for (let rungY = -6; rungY > -LADDER_HEIGHT; rungY -= 9) {
    drawTaperedCurve({ x: -2, y: rungY }, { x: 4, y: rungY + 0.4 }, { x: 10, y: rungY }, 0.7);
  }
}

import { float, vec2, vec3, uniform, exp, atan, sin, time } from "three/tsl";
import { HOVER, MAGIC } from "../config/look.js";
import { pointer, screenToCell } from "../input/drag.js";
import { lerp } from "../helpers/math.js";
import { eveningLight } from "../evening/eveningLight.js";

// the hand over the tree: the dots are carried along its movement like dust in a stirred eddy, and turn slowly round it; at night they also part and lift towards the eye
export const stirCell = uniform(vec2(-1000, -1000));
export const stirAmount = uniform(0);
// how present the hand is over the tree: rises with the stir, but a resting hand keeps a soft light (0–1)
export const handPresence = uniform(0);
// where the hand is going: its direction, as long as it is fast (0 = still, 1 = at stirFullSpeed)
export const handDrift = uniform(vec2(0, 0));
const lastScreen = { x: 0, y: 0 };

const PRESENCE_FOLLOW = 3;      // per second: how fast the hand's light comes and goes
const RESTING_PRESENCE = 0.55;  // the light a still hand keeps over the tree
const DRIFT_FOLLOW = 4;         // per second: how fast its direction follows

export function stepHoverStir(deltaSeconds) {
  const handHere = pointer.screen && !pointer.down;
  handPresence.value = lerp(handPresence.value, handHere ? Math.max(RESTING_PRESENCE, stirAmount.value) : 0, Math.min(1, deltaSeconds * PRESENCE_FOLLOW));
  if (!handHere) { stirAmount.value = lerp(stirAmount.value, 0, Math.min(1, deltaSeconds * MAGIC.stirSettle)); return; }
  const movedX = pointer.screen.x - lastScreen.x, movedY = pointer.screen.y - lastScreen.y;
  const movedPixels = Math.hypot(movedX, movedY);
  lastScreen.x = pointer.screen.x; lastScreen.y = pointer.screen.y;
  const cell = screenToCell(pointer.screen.x, pointer.screen.y);
  const follow = Math.min(1, deltaSeconds * MAGIC.stirFollow);
  stirCell.value.x = lerp(stirCell.value.x, cell.x, follow);
  stirCell.value.y = lerp(stirCell.value.y, cell.y, follow);
  const wanted = Math.min(1, movedPixels / Math.max(deltaSeconds, 0.001) / MAGIC.stirFullSpeed);
  stirAmount.value = lerp(stirAmount.value, wanted, Math.min(1, deltaSeconds * (wanted > stirAmount.value ? MAGIC.stirRise : MAGIC.stirSettle)));
  const driftFollow = Math.min(1, deltaSeconds * DRIFT_FOLLOW);
  const direction = movedPixels > 0 ? { x: movedX / movedPixels * wanted, y: movedY / movedPixels * wanted } : { x: 0, y: 0 };
  handDrift.value.x = lerp(handDrift.value.x, direction.x, driftFollow);
  handDrift.value.y = lerp(handDrift.value.y, direction.y, driftFollow);
}

// How far a dot is from the hand, measured so the touched zone is never a circle: its edge wavers and drifts, and it stretches along the hand's movement.
export function computeHandDistance(cellX, cellY) {
  const away = vec2(cellX, cellY).sub(stirCell);
  const angle = atan(away.y, away.x);
  const waver = float(1).add(sin(angle.mul(3).add(time.mul(0.7))).mul(0.6).add(sin(angle.mul(5).sub(time.mul(1.1))).mul(0.4)).mul(HOVER.waver));
  const driftLength = handDrift.length();
  const alongMovement = away.dot(handDrift.div(driftLength.max(0.001)));
  const stretched = away.length().pow(2).sub(alongMovement.pow(2).mul(driftLength.mul(HOVER.stretch).div(driftLength.mul(HOVER.stretch).add(1))));
  return { away, distance: stretched.max(0).sqrt().mul(waver) };
}

// how far this dot is moved: across and down (cells), and towards the eye (cells)
export function computeHoverStir(cellX, cellY) {
  const { away, distance } = computeHandDistance(cellX, cellY);
  const reach = exp(distance.div(MAGIC.stirRadiusCells).pow(2).negate());
  const outwards = away.div(away.length().max(0.001));
  const roundTheHand = vec2(outwards.y.negate(), outwards.x);
  const night = eveningLight.dots;
  const carried = handDrift.mul(reach).mul(HOVER.wakeCells);
  const turned = roundTheHand.mul(reach).mul(stirAmount).mul(HOVER.swirlCells);
  const parted = outwards.mul(reach).mul(stirAmount).mul(MAGIC.stirCells).mul(night);   // parting leaves a hole ringed by darker dots: only at night
  return vec3(carried.add(turned).add(parted), reach.mul(stirAmount).mul(MAGIC.stirLiftCells).mul(night.mul(0.75).add(0.25)));
}

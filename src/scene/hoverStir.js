import { float, vec2, vec3, uniform, sin, cos, fract, mix, time } from "three/tsl";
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

// How far a dot is from the hand, as this dot feels it: each dot has its own reach (roll 0–1), so the touched zone has no edge or shape, only dots stirred here and there, fewer further out.
export function computeHandDistance(cellX, cellY, roll) {
  const away = vec2(cellX, cellY).sub(stirCell);
  const ownReach = mix(float(HOVER.reachSpread[0]), float(HOVER.reachSpread[1]), roll.pow(2));
  return { away, distance: away.length().div(ownReach) };
}

// how much the hand reaches a dot at this distance: a long soft tail rather than a disc
export const computeReach = (distance, radius) => float(1).div(distance.div(radius).pow(2).add(1).pow(1.5));

// how far this dot is moved: across and down (cells), and towards the eye (cells)
export function computeHoverStir(cellX, cellY, roll) {
  const { away, distance } = computeHandDistance(cellX, cellY, roll);
  const reach = computeReach(distance, float(MAGIC.stirRadiusCells));
  const outwards = away.div(away.length().max(0.001));
  const roundTheHand = vec2(outwards.y.negate(), outwards.x);
  const ownAngle = fract(roll.mul(91.7)).mul(Math.PI * 2).add(time.mul(HOVER.jostleSpin));
  const jostled = vec2(cos(ownAngle), sin(ownAngle)).mul(reach).mul(stirAmount).mul(HOVER.jostleCells);   // each dot knocked its own way, like dust
  const night = eveningLight.dots;
  const carried = handDrift.mul(reach).mul(HOVER.wakeCells).mul(fract(roll.mul(37.3)).mul(0.8).add(0.6));
  const turned = roundTheHand.mul(reach).mul(stirAmount).mul(HOVER.swirlCells);
  const parted = outwards.mul(reach).mul(stirAmount).mul(MAGIC.stirCells).mul(night);   // parting leaves a hole ringed by darker dots: only at night
  return vec3(carried.add(turned).add(jostled).add(parted), reach.mul(stirAmount).mul(MAGIC.stirLiftCells).mul(night.mul(0.75).add(0.25)));
}

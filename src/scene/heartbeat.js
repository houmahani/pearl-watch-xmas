import { vec2, exp, sin, time } from "three/tsl";
import { HEARTBEAT } from "../config/look.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { heartPhase, heartStrength } from "./heartbeatClock.js";

const GEOMETRY = treeGeometry();
const BREATH = Math.PI * 2 / HEARTBEAT.breathSeconds;

// where the ring of light is at a distance from the heart (0 the heart, 1 the edge): 0 → 1 as it passes
function ringAt(distance) {
  const front = heartPhase.mul(1 + HEARTBEAT.width * 2).sub(HEARTBEAT.width);   // from the heart out past the edge
  const apart = distance.sub(front).div(HEARTBEAT.width);
  return exp(apart.mul(apart).negate()).mul(heartStrength);
}

// The tree breathes from its heart: every dot swells and settles round the centre, and a ring of light radiates out on each beat (beat 0 → 1),
// nudging the dots it passes outwards; nothing leaves its place, the shape never changes.
export function computeHeartbeat(cellX, cellY) {
  const fromHeart = vec2(cellX.sub(GEOMETRY.centreX), cellY.sub(GEOMETRY.centreY));
  const length = fromHeart.length();
  const distance = length.div(GEOMETRY.outerRadius);
  const outwards = fromHeart.div(length.max(0.001));
  const beat = ringAt(distance);
  const breath = sin(time.mul(BREATH)).mul(HEARTBEAT.breathCells).mul(distance.min(1));
  return { beat, push: outwards.mul(beat.mul(HEARTBEAT.pushCells).add(breath)) };
}

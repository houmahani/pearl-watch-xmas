import { RESCUE } from "../config/rescue.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { pseudoRandom } from "../helpers/math.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

const BOWL = RESCUE.catch.bowl;

// The big bowl held up over the head under the falling grains: a heap that grows with what it really caught, a stream pouring in while grains arrive.
export function drawCatchBowl(hand, { fill = 0, pour = 0, seconds = 0 } = {}) {
  const halfWidth = BOWL.halfWidth;
  const rim = { x: hand.x, y: hand.y - BOWL.depth };
  context.fillStyle = PUPPET_PALETTE.paper;
  context.beginPath();
  context.moveTo(rim.x - halfWidth, rim.y);
  context.quadraticCurveTo(rim.x, hand.y + BOWL.depth * 0.6, rim.x + halfWidth, rim.y);
  context.closePath();
  context.fill();
  drawHeap(rim, halfWidth, Math.min(1, fill));
  drawTaperedCurve({ x: rim.x - halfWidth, y: rim.y }, { x: rim.x, y: hand.y + BOWL.depth * 0.6 }, { x: rim.x + halfWidth, y: rim.y }, BOWL.lineScale);
  drawTaperedCurve({ x: rim.x - halfWidth, y: rim.y }, { x: rim.x, y: rim.y + BOWL.rimDip }, { x: rim.x + halfWidth, y: rim.y }, BOWL.lineScale * 0.7);
  context.fillStyle = PUPPET_PALETTE.ink;
  if (pour > 0) drawStream(rim, halfWidth, pour, seconds);
}

// grains heaped above the rim, a low dome rising with the fill
function drawHeap(rim, halfWidth, fill) {
  if (fill <= 0) return;
  context.fillStyle = PUPPET_PALETTE.ink;
  const grains = Math.round(BOWL.heapGrains * fill);
  for (let grainIndex = 0; grainIndex < grains; grainIndex++) {
    const across = pseudoRandom(grainIndex * 3.1) * 2 - 1;
    const dome = (1 - across * across) * BOWL.heapHeight * fill;
    const x = rim.x + across * halfWidth * 0.85;
    const y = rim.y - pseudoRandom(grainIndex * 5.7) * dome;
    drawDot({ x, y }, BOWL.grainRadius * (0.7 + pseudoRandom(grainIndex * 1.9) * 0.6));
  }
}

// grains falling into the bowl from above, each on its own loop
function drawStream(rim, halfWidth, pour, seconds) {
  for (let grainIndex = 0; grainIndex < BOWL.streamGrains; grainIndex++) {
    const along = (seconds * BOWL.streamSpeed + pseudoRandom(grainIndex * 7.3)) % 1;
    if (pseudoRandom(grainIndex * 2.3) > pour) continue;
    const x = rim.x + (pseudoRandom(grainIndex * 11.1) * 2 - 1) * halfWidth * 0.6;
    const y = rim.y - BOWL.streamHeight * (1 - along * along);
    drawDot({ x, y }, BOWL.grainRadius * (0.6 + 0.4 * along));
  }
}

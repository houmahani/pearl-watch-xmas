import { BIRD } from "../config/bird.js";
import { GRID } from "../config/grid.js";
import { initialTree } from "../sand/grid.js";
import { knockAt } from "../sand/knockAt.js";
import { screenToCell } from "../input/drag.js";
import { rememberHole } from "../crew/holes.js";
import { triggerGasp } from "../crew/gasp.js";
import { hand } from "../visitor/handIntent.js";
import { evening } from "../evening/eveningClock.js";
import { sendCatcher } from "../crew/catchFalling.js";

// A bird clips the tree: for a moment after it first touches it, grains round it fall. The crew gasps and repairs,
// but it isn't the visitor: no danger trail, no memory of the hand, nothing learnt about who breaks.
export function brushTree(bird, seconds) {
  if (hand.breaking) return;   // the hand uses the same knock this frame
  const cell = screenToCell(bird.x, bird.y);
  if (cell.x <= 0 || cell.x >= GRID.width || cell.y <= 0 || cell.y >= GRID.height) return;
  const onTree = initialTree.homeMask[Math.floor(cell.y) * GRID.width + Math.floor(cell.x)] === 1;
  if (onTree && bird.touchedAt === null) {
    bird.touchedAt = seconds;
    triggerGasp(seconds);
    sendCatcher(cell.x, seconds);   // the nearest free elf runs under the falling grains with its bowl
  }
  if (bird.touchedAt === null || seconds - bird.touchedAt > BIRD.brushSeconds) return;
  knockAt(cell.x, cell.y, BIRD.knockRadius * (evening.progress >= BIRD.nightFrom ? BIRD.nightKnock : 1));   // gentler at night
  rememberHole(cell.x, cell.y);
}

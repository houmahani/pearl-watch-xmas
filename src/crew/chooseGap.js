import { GRID } from "../config/grid.js";
import { TILES } from "../senses/senseMaps.js";
import { damagedTiles } from "../senses/damagedTiles.js";
import { pseudoRandom } from "../helpers/math.js";
import { cellToScreen, screenXToCell } from "../world/screenMapping.js";
import { isClaimedByAnother } from "./claims.js";
import { measureSandDistances } from "./sandDistances.js";
import { traitsOf } from "./personalities.js";
import { ladderNear } from "./ladders.js";
import { wariness } from "../visitor/crewWariness.js";
import { sayWhy } from "./sayWhy.js";

const CONTINUITY_RADIUS = 60;   // cells: a gap this close to the last one counts as "the same job"
const TIE_BREAK = 0.05;         // a little taste of its own, so two elves alike don't always want the same spot
const NO_SAND = 1e9;
const HAND_MATTERS = 0.2;   // the hand's danger on a skipped gap worth mentioning

// What the elf feels about one gap, each between 0 and 1 (the personality's weights turn them into a score).
function feelingsAbout(tile, elf, elfColumn, sandDistances, largestPatch) {
  const sandTrip = sandDistances[Math.round(tile.cellX)] >= NO_SAND ? GRID.width : sandDistances[Math.round(tile.cellX)];
  const trip = Math.abs(tile.cellX - elfColumn) + sandTrip;
  const sinceLast = elf.lastHole ? Math.hypot(tile.cellX - elf.lastHole.x, tile.cellY - elf.lastHole.y) : Infinity;
  return {
    size: tile.patch / largestPatch,
    height: 1 - tile.tileY / TILES.height,
    distance: Math.min(1, trip / GRID.width),
    crowd: Math.min(1, tile.busy),
    danger: Math.min(1, tile.danger) * wariness(),   // the hand feels more dangerous with a breaker, less with a helper
    continuity: Math.max(0, 1 - sinceLast / CONTINUITY_RADIUS),
    ladder: ladderNear(cellToScreen(tile.cellX, GRID.height).x) ? 1 : 0,
  };
}
export function scoreOf(feelings, weights) {
  let score = 0;
  for (const reason in weights) score += weights[reason] * feelings[reason];
  return score;
}
// The gap this elf most wants to repair, or null; the reasons stay on the elf (elf.choice) so they can be shown.
export function chooseGap(elf) {
  const { tiles, largestPatch } = damagedTiles();
  const weights = traitsOf(elf).weights;
  const elfColumn = screenXToCell(elf.x);
  const sandDistances = measureSandDistances();
  let best = null, bestFearless = null;
  for (const tile of tiles) {
    if (isClaimedByAnother(tile.cellX, elf)) continue;
    const feelings = feelingsAbout(tile, elf, elfColumn, sandDistances, largestPatch);
    const taste = pseudoRandom(elf.index * 7919 + tile.tileY * TILES.width + tile.tileX) * TIE_BREAK;
    const score = scoreOf(feelings, weights) + taste;
    if (!best || score > best.score) best = { tile, feelings, score };
    const fearless = score - weights.danger * feelings.danger;   // the same gap with the hand ignored
    if (!bestFearless || fearless > bestFearless.score) bestFearless = { tile, feelings, score: fearless };
  }
  elf.choice = best;
  elf.choseAt = performance.now() / 1000;
  if (best) sayWhy(elf, best, bestFearless?.tile !== best.tile && bestFearless.feelings.danger > HAND_MATTERS ? bestFearless : null);
  return best ? { x: best.tile.cellX, y: best.tile.cellY } : null;
}

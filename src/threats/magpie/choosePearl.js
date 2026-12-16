import { MAGPIE } from "../../config/magpies.js";
import { GRID } from "../../config/grid.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { pointer } from "../../input/drag.js";
import { crew } from "../../crew/crew.js";
import { pearls } from "../../pearls/pearls.js";
import { initialTree } from "../../sand/grid.js";
import { treeGeometry } from "../../tree/treeGeometry.js";
import { guardedShare } from "./magpieMind.js";
import { EXPERIENCE } from "../../config/experience.js";

// The magpie's choice, as an agent: among the hung pearls nobody else is after, the one furthest from the visitor's hand and from the elves.
// Or, now and then (always with no pearl to take), a spot on the tree to tear at, away from the hand: only while the tree can break (EXPERIENCE.treeBreaks).
// side (-1 left, 1 right, or null): the side of the tree it came in from, which it keeps to
export function choosePearl(side = null) {
  const free = pearls.filter((pearl) => pearl.state === "hung" && !pearl.eyedBy);
  const hung = free.length ? free : pearls.filter((pearl) => pearl.state === "hung");   // two may go for the same one
  if (!hung.length || (EXPERIENCE.treeBreaks && Math.random() < MAGPIE.peckChance)) return { pearl: null, cell: randomTreeCell() };
  let best = null, bestScore = -Infinity;
  for (const pearl of hung) {
    const screen = cellToScreen(pearl.spot.x, pearl.spot.y);
    const fromHand = pointer.screen ? Math.min(1, Math.hypot(screen.x - pointer.screen.x, screen.y - pointer.screen.y) / MAGPIE.avoidHand) : 1;
    const fromElves = Math.min(1, Math.min(...crew.map((elf) => Math.hypot(screen.x - elf.x, screen.y - elf.y))) / MAGPIE.avoidElves);
    const onItsSide = side === null || Math.sign(pearl.spot.x - treeGeometry().centreX) === side ? 1 : 0;
    const unguarded = 1 - guardedShare(Math.sign(pearl.spot.x - treeGeometry().centreX) || 1);   // where the visitor's taps rarely go
    const score = fromHand + fromElves * 0.6 + onItsSide * 2 + unguarded * MAGPIE.mind.pearlBonus + Math.random() * 0.5;
    if (score > bestScore) { bestScore = score; best = pearl; }
  }
  if (best) return { pearl: best, cell: best.spot };
  return { pearl: null, cell: randomTreeCell() };
}

const CELL_TRIES = 12;   // spots tried: it keeps the one furthest from the hand
function randomTreeCell() {
  let best = { x: GRID.width / 2, y: GRID.height / 2 }, bestDistance = -1;
  for (let attempt = 0, found = 0; attempt < 200 && found < CELL_TRIES; attempt++) {
    const x = Math.floor(Math.random() * GRID.width), y = Math.floor(Math.random() * GRID.height * 0.9);
    if (initialTree.homeMask[y * GRID.width + x] !== 1) continue;
    found++;
    const screen = cellToScreen(x, y);
    const distance = pointer.screen ? Math.hypot(screen.x - pointer.screen.x, screen.y - pointer.screen.y) + Math.random() * 150 : Math.random();
    if (distance > bestDistance) { bestDistance = distance; best = { x, y }; }
  }
  return best;
}

import { MAGPIE } from "../../config/magpies.js";
import { GRID } from "../../config/grid.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { pointer } from "../../input/drag.js";
import { crew } from "../../crew/crew.js";
import { pearls } from "../../pearls/pearls.js";
import { initialTree } from "../../sand/grid.js";

// The magpie's choice, as an agent: among the hung pearls nobody else is after, the one furthest from the visitor's hand and from the elves.
// No pearl to take: a spot on the tree to tear at.
export function choosePearl() {
  const hung = pearls.filter((pearl) => pearl.state === "hung" && !pearl.eyedBy);
  let best = null, bestScore = -Infinity;
  for (const pearl of hung) {
    const screen = cellToScreen(pearl.spot.x, pearl.spot.y);
    const fromHand = pointer.screen ? Math.min(1, Math.hypot(screen.x - pointer.screen.x, screen.y - pointer.screen.y) / MAGPIE.avoidHand) : 1;
    const fromElves = Math.min(1, Math.min(...crew.map((elf) => Math.hypot(screen.x - elf.x, screen.y - elf.y))) / MAGPIE.avoidElves);
    const score = fromHand + fromElves * 0.6 + Math.random() * 0.5;
    if (score > bestScore) { bestScore = score; best = pearl; }
  }
  if (best) return { pearl: best, cell: best.spot };
  return { pearl: null, cell: randomTreeCell() };
}

function randomTreeCell() {
  for (let attempt = 0; attempt < 40; attempt++) {
    const x = Math.floor(Math.random() * GRID.width), y = Math.floor(Math.random() * GRID.height * 0.85);
    if (initialTree.homeMask[y * GRID.width + x] === 1) return { x, y };
  }
  return { x: GRID.width / 2, y: GRID.height / 2 };
}

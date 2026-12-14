import { GAME } from "../config/game.js";
import { GRID } from "../config/grid.js";
import { initialTree } from "../sand/grid.js";
import { knockAt } from "../sand/knockAt.js";
import { evening } from "../evening/eveningClock.js";
import { triggerGasp } from "../crew/gasp.js";
import { game, keepBest } from "./gameState.js";
import { health, stepTreeHealth } from "./treeHealth.js";
import { showChapterCard, showFallCard } from "./cards.js";
import { resetRun } from "./resetRun.js";
import { stepDirector } from "./director.js";

const COLLAPSE_RADIUS = 11;  // cells per knock as the tree falls
showChapterCard(() => { game.phase = "playing"; });

// The run: the time held grows while the tree stands; below the line it falls apart, the elves gasp, and the card offers another try.
export function stepGame(seconds, deltaSeconds) {
  stepTreeHealth(deltaSeconds);
  evening.paused = game.phase !== "playing";
  if (game.phase === "playing") {
    game.held += deltaSeconds;
    stepDirector(seconds, deltaSeconds);
    if (health.value < GAME.fallBelow) { game.phase = "falling"; game.fellAt = seconds; triggerGasp(seconds); }
  } else if (game.phase === "falling") {
    const share = (seconds - game.fellAt) / GAME.collapseSeconds;
    if (Math.random() < GAME.collapseKnocks * deltaSeconds / GAME.collapseSeconds) knockSomewhere();
    if (share >= 1) {
      game.phase = "fallen";
      showFallCard(keepBest(), () => { resetRun(); game.phase = "playing"; });
    }
  }
}

function knockSomewhere() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const column = Math.floor(Math.random() * GRID.width), row = Math.floor(Math.random() * GRID.height);
    if (initialTree.homeMask[row * GRID.width + column] !== 1) continue;
    knockAt(column, row, COLLAPSE_RADIUS);
    return;
  }
}

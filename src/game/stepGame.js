import { GAME } from "../config/game.js";
import { GRID } from "../config/grid.js";
import { initialTree } from "../sand/grid.js";
import { knockAt } from "../sand/knockAt.js";
import { evening } from "../evening/eveningClock.js";
import { triggerGasp } from "../crew/gasp.js";
import { game, keepBest } from "./gameState.js";
import { health, stepTreeHealth } from "./treeHealth.js";
import { resetRun } from "./resetRun.js";
import { stepDirector } from "./director.js";
import { showChapterCard, showFallCard, showWinCard } from "./cards.js";
import { pearls } from "../pearls/pearls.js";
import { star, placeStar } from "../star/star.js";
import { EVENING } from "../config/evening.js";

const COLLAPSE_RADIUS = 11;  // cells per knock as the tree falls
showChapterCard(() => { game.phase = "playing"; });

// The run: the time held grows while the tree stands; below the line it falls apart, the elves gasp, and the card offers another try.
export function stepGame(seconds, deltaSeconds) {
  stepTreeHealth(deltaSeconds);
  evening.paused = game.phase !== "playing";
  evening.speed = EVENING.seconds / GAME.nightSeconds;   // the whole evening fits in one night of the game
  if (game.phase === "playing") {
    game.held += deltaSeconds;
    stepDirector(seconds, deltaSeconds);
    if (health.value < GAME.fallBelow) { game.phase = "falling"; game.fellAt = seconds; triggerGasp(seconds); }
    else if (evening.progress >= 1) winTheNight(seconds);
  } else if (game.phase === "won") {
    if (seconds - game.wonAt >= GAME.winCardAfter) { game.phase = "card"; showWinCard(pearls.filter((pearl) => pearl.state === "hung").length, pearls.length, () => { resetRun(); game.phase = "playing"; }); }
  } else if (game.phase === "falling") {
    const share = (seconds - game.fellAt) / GAME.collapseSeconds;
    if (Math.random() < GAME.collapseKnocks * deltaSeconds / GAME.collapseSeconds) knockSomewhere();
    if (share >= 1) {
      game.phase = "fallen";
      showFallCard(keepBest(), () => { resetRun(); game.phase = "playing"; });
    }
  }
}

// Midnight with the tree standing: the star goes up (if the elves had not put it up yet), its light runs down the tree.
function winTheNight(seconds) {
  game.phase = "won";
  game.wonAt = seconds;
  if (star.state !== "up") placeStar(seconds);
}

function knockSomewhere() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const column = Math.floor(Math.random() * GRID.width), row = Math.floor(Math.random() * GRID.height);
    if (initialTree.homeMask[row * GRID.width + column] !== 1) continue;
    knockAt(column, row, COLLAPSE_RADIUS);
    return;
  }
}

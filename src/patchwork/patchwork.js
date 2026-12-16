import { PATCHWORK } from "../config/patchwork.js";
import { GRID } from "../config/grid.js";
import { makerReveal } from "../scene/makerReveal.js";
import { pointer, screenToCell } from "../input/drag.js";
import { initialTree } from "../sand/grid.js";
import { game } from "../game/gameState.js";
import { coreElves } from "../warmth/warmth.js";
import { speak } from "../speech/voice.js";
import { threatsOn } from "../game/oneAtATime.js";
import { rebuild, showsMakers } from "../rebuild/rebuild.js";
import { CLOUD_PLAY } from "../config/rebuild.js";
import { star } from "../star/star.js";

const rebuildFinale = () => rebuild.finale && rebuild.phase !== "idle";
const starIsUp = () => game.phase !== "try" && !game.failed && star.state === "up";   // the night won and the star shining: only then whose work is where

const REACH_CELLS = 6;   // the hand counts as on the tree this close to one of its grains' places
const rest = { x: 0, y: 0, since: null };
let shownOnce = false;

// is the hand over the tree's shape (where its grains belong)?
function overTheTree(screen) {
  const cell = screenToCell(screen.x, screen.y);
  for (let row = -REACH_CELLS; row <= REACH_CELLS; row += 3) for (let column = -REACH_CELLS; column <= REACH_CELLS; column += 3) {
    const x = Math.round(cell.x) + column, y = Math.round(cell.y) + row;
    if (x >= 0 && x < GRID.width && y >= 0 && y < GRID.height && initialTree.homeMask[y * GRID.width + x] === 1) return true;
  }
  return false;
}

// The patchwork shows once Christmas Eve is won and the star is up, for good (and in try mode while the hand rests still on the tree): whose work is where.
export function stepPatchwork(seconds, deltaSeconds) {
  const hand = pointer.screen;
  if (!hand || pointer.down || Math.hypot(hand.x - rest.x, hand.y - rest.y) > PATCHWORK.stillPixels) Object.assign(rest, { x: hand?.x ?? 0, y: hand?.y ?? 0, since: seconds });
  const resting = game.phase === "try" && hand && !pointer.down && seconds - rest.since >= PATCHWORK.restSeconds && overTheTree(hand) && !threatsOn();   // under a resting hand only in try mode: in the game it would pull the eye
  const target = resting || (starIsUp() && (game.phase === "won" || showsMakers())) || (game.phase === "try" && showsMakers()) ? 1 : 0;   // the end's burst shows whose part is whose
  const step = deltaSeconds / (rebuildFinale() ? CLOUD_PLAY.colourSeconds : PATCHWORK.fadeSeconds);   // the end's cloud turns to the elves' colours slowly
  makerReveal.value += Math.max(-step, Math.min(step, target - makerReveal.value));
  if (target === 1 && starIsUp() && !shownOnce) { shownOnce = true; showedFirst(); }
}

// the first time: one of them says what it is
function showedFirst() {
  const elves = coreElves();
  speak(elves[Math.floor(Math.random() * elves.length)], "patchwork", { urgent: true });
}

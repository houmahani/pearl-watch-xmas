import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { pseudoRandom } from "../helpers/math.js";
import { cellToScreen } from "../world/screenMapping.js";
import { CORE_PERSONALITIES } from "./personalities.js";
import { treeGeometry } from "../tree/treeGeometry.js";

import { TREE } from "../config/tree.js";

const HOME_SPOTS = TREE.homeSpots;   // where the crew lives (see config/tree.js)

export const PILE_WAIT = 1.2;   // seconds an elf waits for falling grains before climbing for the ones stuck in the branches
export function createElf(elfIndex, extra = {}) { return {
  index: elfIndex,
  x: 0, y: 0, home: 0,
  speed: 0.85 + pseudoRandom(elfIndex + 1) * 0.3,       // ±15 %
  size: 0.92 + pseudoRandom(elfIndex + 11) * 0.16,      // ±8 %
  phase: pseudoRandom(elfIndex + 21) * 10,              // its own rhythm
  task: "rest", carrying: 0, climb: 0, timer: 0, facing: 1, hole: null, onLadder: false, pileColumn: null, waited: 0,
  // what it does when there is nothing to repair: the left pair tosses a grain, on the right one lies down, one sits
  restStyle: "idle",   // all four rest on the snow (no perch up a ladder)
  perched: false,
  surprise: 0, frozenUntil: 0, gaspStart: null, tickle: {},
  request: null, helpedBy: null, awaitingSand: false, tossStart: 0, gather: null, placedAt: -Infinity, ladder: null, waitingFor: null, guardX: null,
  chill: 0, coldPace: 1, ill: false, leaving: false, leftOut: 0,   // cold nights in a row, and nights you left it out not yet forgiven (warmth/)
  helper: false, callingUntil: 0, wavingUntil: 0, saidGoodbye: false, thankUntil: 0, sulkUntil: 0,
  personality: CORE_PERSONALITIES[elfIndex % 4],
  idle: null, lastIdle: null, griefStart: 0, griefUntil: 0, tripStart: 0, tripUntil: 0, admireUntil: 0, willTrip: false, marvel: null,
  ...extra,
}; }
export const crew = Array.from({ length: SETTINGS.crewSize }, (_, elfIndex) => createElf(elfIndex));
export const REST_DELAY = 1.2;   // seconds after the work is done before they start playing
export const TOSS = { period: 1.8, height: 70 };   // seconds for a return trip of the grain, arc height in px
export let calmTime = 0;

// how long everyone has been home with nothing to do (idles and the perch wait for it)
export function updateCalmTime(isCalm, deltaSeconds) { calmTime = isCalm ? calmTime + deltaSeconds : 0; }
// its spot on the snow: its side of the tree, inner or outer, moved by its last stroll, never off the screen
export function homeOf(elf) {
  const side = elf.index % 2 === 0 ? -1 : 1;
  const homeShare = HOME_SPOTS[Math.min(Math.floor(elf.index / 2), HOME_SPOTS.length - 1)];
  const spot = treeGeometry().centreX + (side * homeShare + (elf.homeShift ?? 0)) * treeGeometry().width / 2;
  return Math.min(innerWidth - TREE.homeMargin, Math.max(TREE.homeMargin, cellToScreen(spot, GRID.height).x));
}
export function placeCrewAtHome() {
  for (const elf of crew) {
    if (elf.helper) continue;
    elf.home = homeOf(elf);
    if (!elf.x) elf.x = elf.home;
  }
}
if (import.meta.env.DEV) window.crew = crew;   // debug: read their tasks in the console

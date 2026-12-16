import { GAME } from "../config/game.js";
import { ELF_LOOKS } from "../config/elfLooks.js";
import { coreElves } from "../warmth/warmth.js";
import { closeRequestsFrom } from "../crew/board.js";
import { finale, topTipCell } from "../crew/finale.js";
import { cellToScreen } from "../world/screenMapping.js";
import { star } from "../star/star.js";
import { startAurora } from "../wonders/aurora.js";
import { startEndFireworks } from "../wonders/endFireworks.js";
import { playSound } from "../sound/sounds.js";
import { marvelInTurn } from "../wonder/marvel.js";
import { startRebuild } from "../rebuild/rebuild.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const SETTING = GAME.celebration;
const STAYS_UP = new Set(["climbDown", "pearlClimb", "pearlHang", "finaleClimb", "finalePlace", "towerDown"]);   // finishing on their own way down
// stage: down (everyone comes to the snow), carry (one takes the star up), lights (the sky answers), burst (the tree bursts into a cloud of light), greet (they thank us), over
const celebration = { stage: "idle", since: 0, carrier: null };
const onTheSnow = (elf) => elf.climb <= 0 && !elf.perched && !elf.onTower && elf.task === "rest";

// Midnight with the night held: every elf leaves its work and comes down, then one carries the star up.
export function startCelebration(seconds) {
  Object.assign(celebration, { stage: "down", since: seconds, carrier: null });
  for (const elf of coreElves()) {
    closeRequestsFrom(elf);
    Object.assign(elf, { request: null, helpedBy: null, defence: null, marvel: null, frozenUntil: 0 });
    if (STAYS_UP.has(elf.task)) continue;
    if (elf.onLadder && elf.climb > 0) elf.task = "climbDown";
    else if (elf.onTower) elf.task = "towerDown";
    else Object.assign(elf, { task: "rest", hole: null, climb: 0, perched: false, onLadder: false });   // the perch too: it hops down
  }
}
export const isCelebrating = () => celebration.stage !== "idle" && celebration.stage !== "over";

export function stepCelebration(seconds) {
  const elves = coreElves();
  const since = seconds - celebration.since;
  if (celebration.stage === "down" && !finale.elf && (elves.every(onTheSnow) || since > SETTING.downSeconds)) carryTheStar(seconds, elves);
  else if (celebration.stage === "carry" && star.state === "up") {
    Object.assign(celebration, { stage: "lights", since: seconds });
    playSound("musicBox");
    startAurora(seconds);   // the sky answers the star
    startEndFireworks(seconds);   // and the village lets off fireworks
  } else if (celebration.stage === "lights" && ((celebration.carrier.climb <= 0 && since > SETTING.lightsSeconds) || since > SETTING.lightsSeconds * 2)) burstTheTree(seconds);
  else if (celebration.stage === "burst" && since > SETTING.burstSeconds) greetUs(seconds, elves);   // the tree stays a cloud: it comes home when they play again
  else if (celebration.stage === "greet" && since > SETTING.greetSeconds) celebration.stage = "over";
}
export const celebrationOver = () => celebration.stage === "over";
export const resetCelebration = () => { Object.assign(celebration, { stage: "idle", carrier: null }); };

// the one nearest the tip takes the star up its ladder (the finale's climb)
function carryTheStar(seconds, elves) {
  const tipX = cellToScreen(topTipCell.x, topTipCell.y).x;
  const ready = elves.filter(onTheSnow);
  const carrier = (ready.length ? ready : elves).sort((one, other) => Math.abs(one.x - tipX) - Math.abs(other.x - tipX))[0];
  Object.assign(carrier, { task: "finaleWalk", carrying: 1, climb: 0, frozenUntil: 0, marvel: null });
  Object.assign(finale, { elf: carrier, star: true });
  star.state = "carried";
  Object.assign(celebration, { stage: "carry", since: seconds, carrier });
}

// the BURST: every grain of the tree bursts into a cloud from its heart, swirls, and the elves pull it home the star still shining at the tip; it stays a cloud until the visitor plays again (resetRun)
function burstTheTree(seconds) {
  Object.assign(celebration, { stage: "burst", since: seconds });
  startRebuild(treeGeometry().centreX, treeGeometry().centreY, seconds, { finale: true });
}

// all of them face us and thank us, each its own way, one after the other
function greetUs(seconds, elves) {
  Object.assign(celebration, { stage: "greet", since: seconds });
  elves.forEach((elf, order) => {
    const greetings = ELF_LOOKS[elf.personality]?.greetings ?? ["wave"];
    marvelInTurn(elf, seconds, greetings.map((pose) => ({ pose, duration: SETTING.greetPoseSeconds, facingUs: true })), order * SETTING.greetStagger);
  });
}

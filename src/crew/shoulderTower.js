import { TEAMWORK } from "../config/teamwork.js";
import { ELF } from "../config/elf.js";
import { crew } from "./crew.js";
import { grainsInBowl } from "./readBowls.js";
import { say } from "../speech/speech.js";
import { stopAskingForHolder } from "./holdLadder.js";

const TOWER = TEAMWORK.tower;
const SHOULDER_HEIGHT = ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2 - TOWER.sink;   // its feet on the friend's head, squashing its hat a little
const ASK_WORDS = "Boost me?";
const ANSWER_WORDS = "Hop on!";
export const TOWER_TASKS = new Set(["towerWait", "towerUp", "towerDown"]);
const isFree = (elf, asker) => elf !== asker && !elf.helper && !elf.ill && elf.task === "rest" && elf.climb <= 0 && grainsInBowl(elf) === 0;

// A gap just out of arm's reach (higher than its hands, lower than its hands on a friend's shoulders): it asks the nearest free friend for a boost instead of a ladder.
export function tryTower(elf, neededPixels, reachPixels, scale) {
  if (neededPixels <= reachPixels || neededPixels > reachPixels + SHOULDER_HEIGHT * scale) return false;
  const friend = crew.filter((other) => isFree(other, elf)).sort((one, other) => Math.abs(one.x - elf.x) - Math.abs(other.x - elf.x))[0];
  if (!friend) return false;
  Object.assign(elf, { task: "towerWait", onTower: true, onLadder: false, climb: 0, booster: friend });
  Object.assign(friend, { task: "boost", boosting: elf });
  stopAskingForHolder(elf);
  say(elf, ASK_WORDS, 2, { urgent: true });
  return true;
}

// The friend comes and braces, the climber steps up onto its shoulders, paints, steps down.
export function updateTower(elf, walkTowards, deltaSeconds, startPainting) {
  const friend = elf.booster;
  if (!friend || friend.task !== "boost") { endTower(elf); return; }
  if (elf.task === "towerWait" && friend.braced) { elf.task = "towerUp"; say(friend, ANSWER_WORDS, 1.6, { urgent: true }); }
  const shoulder = SHOULDER_HEIGHT;
  if (elf.task === "towerUp") {
    elf.climb = Math.min(shoulder, elf.climb + shoulder * deltaSeconds / TOWER.climbSeconds);
    if (elf.climb >= shoulder) startPainting(elf);
  }
  if (elf.task === "towerDown") {
    elf.climb = Math.max(0, elf.climb - shoulder * deltaSeconds / TOWER.climbSeconds);
    if (elf.climb <= 0) endTower(elf);
  }
}
export function updateBooster(elf, walkTowards, deltaSeconds) {
  const climber = elf.boosting;
  if (!climber || !(TOWER_TASKS.has(climber.task) || (climber.task === "paint" && climber.onTower))) { Object.assign(elf, { task: "rest", boosting: null, braced: false }); return; }
  elf.braced = walkTowards(elf, climber.x, deltaSeconds);   // right under it
}
function endTower(elf) {
  if (elf.booster) Object.assign(elf.booster, { task: "rest", boosting: null, braced: false });
  Object.assign(elf, { task: "rest", onTower: false, climb: 0, booster: null });
}
export const shoulderLift = (elf, scale) => (elf.onTower ? elf.climb * scale : 0);   // px the climber stands above the ground

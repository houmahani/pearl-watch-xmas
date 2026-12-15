import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { TEAMWORK } from "../config/teamwork.js";
import { pseudoRandom } from "../helpers/math.js";
import { cellToScreen, screenXToCell } from "../world/screenMapping.js";
import { passJobs, scoopJobs } from "../sand/elfGpuWork.js";
import { closeRequestsFrom, openRequests, postRequest, requests } from "./board.js";
import { findPileNear } from "./claims.js";
import { chooseGap } from "./chooseGap.js";
import { traitsOf } from "./personalities.js";
import { learnFromHelp, learnFromSilence } from "./learning/lessons.js";
import { speak } from "../speech/voice.js";
import { nearestFriend } from "./nearestFriend.js";

export const CARRIER_TASKS = new Set(["fetchSand", "bringSand", "tossUp"]);
const isWaitingForSand = (climber) => climber.awaitingSand && ["toTree", "climbUp", "waitSand"].includes(climber.task);

// The sand is far from the gap: ask for a carrier and head straight for the tree.
export function askForSandIfFar(elf) {
  if (elf.pileColumn === null || Math.abs(elf.pileColumn - elf.hole.x) < TEAMWORK.relayDistance) return false;
  if (Math.random() >= traitsOf(elf).asks) return false;
  postRequest("bringSand", elf);
  speak(elf, "askSand", { group: "ask", other: nearestFriend(elf) });
  elf.awaitingSand = true;
  elf.carrying = 0;
  elf.task = "toTree";
  return true;
}
// At the foot of the tree: if nobody took the request, it goes for the sand itself.
export function goForSandIfNobodyCame(elf) {
  if (!elf.awaitingSand || requests.some((request) => request.kind === "bringSand" && request.from === elf && request.takenBy)) return false;
  closeRequestsFrom(elf);
  learnFromSilence(elf);
  elf.awaitingSand = false;
  elf.task = "toPile";
  return true;
}
// Up the ladder with no sand yet: wait for the toss (or give up after a while).
export function waitForSand(elf, deltaSeconds) {
  elf.waited += deltaSeconds;
  if (elf.waited < TEAMWORK.sandPatience) return;
  closeRequestsFrom(elf);
  learnFromSilence(elf);
  elf.awaitingSand = false;
  elf.waited = 0;
  elf.task = "climbDown";
}
export function answerSandRequest(elf) {
  for (const request of openRequests("bringSand")) {
    if (!request.from.hole) { closeRequestsFrom(request.from); continue; }   // the climber gave up meanwhile
    const willing = pseudoRandom(elf.index * 977 + request.from.index * 31 + Math.floor(request.from.hole.x)) < traitsOf(elf).helpful;
    if (!willing) continue;
    request.takenBy = elf;
    elf.request = request;
    elf.pileColumn = findPileNear(request.from.hole.x);
    if (elf.pileColumn === null) { request.takenBy = null; elf.request = null; continue; }
    elf.task = "fetchSand";
    speak(elf, "answerSand", { group: "answer", other: request.from });
    return true;
  }
  return false;
}
// The carrier: to the sand, scoop, to the foot of the ladder, toss it up.
export function updateCarrier(elf, walkTowards, deltaSeconds, seconds) {
  const climber = elf.request?.from;
  if (!climber || !isWaitingForSand(climber)) { keepTheSandForItself(elf); return; }
  if (elf.task === "fetchSand" && walkTowards(elf, cellToScreen(elf.pileColumn, GRID.height).x, deltaSeconds)) {
    scoopJobs.push({ column: elf.pileColumn, elfIndex: elf.index });
    elf.carrying = SETTINGS.bowlSize;
    elf.task = "bringSand";
  } else if (elf.task === "bringSand") {
    const side = Math.sign(elf.x - climber.x) || 1;
    const footX = climber.x + side * TEAMWORK.holdGap * 2;
    if (walkTowards(elf, footX, deltaSeconds) && climber.task === "waitSand") { elf.task = "tossUp"; elf.tossStart = seconds; elf.facing = -side; }
  } else if (elf.task === "tossUp" && seconds - elf.tossStart > TEAMWORK.tossTime) {
    passJobs.push({ fromIndex: elf.index, toIndex: climber.index });
    elf.carrying = 0;
    climber.carrying = SETTINGS.bowlSize;
    climber.awaitingSand = false;
    climber.task = "paint";
    climber.timer = SETTINGS.paintTime * traitsOf(climber).paintBoost;
    closeRequestsFrom(climber);
    learnFromHelp(climber);
    elf.task = "rest";
  }
}
// The climber gave up: a carrier with a full bowl repairs a gap itself rather than losing the grains.
function keepTheSandForItself(elf) {
  elf.request = null;
  if (elf.task === "fetchSand" || elf.carrying === 0) { elf.task = "rest"; return; }
  const gap = chooseGap(elf) ?? { x: screenXToCell(elf.x), y: 0 };
  elf.hole = gap;
  elf.task = "toTree";
}

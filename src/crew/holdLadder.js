import { TEAMWORK } from "../config/teamwork.js";
import { pseudoRandom } from "../helpers/math.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { closeRequestsFrom, openRequests, postRequest, requests } from "./board.js";
import { traitsOf } from "./personalities.js";
import { learnFromHelp, learnFromSilence } from "./learning/lessons.js";
import { speak } from "../speech/voice.js";
import { nearestFriend } from "./nearestFriend.js";
import { EXPERIENCE } from "../config/experience.js";

const LADDER_TASKS = new Set(["toTree", "climbUp", "paint", "climbDown", "waitSand", "waitLadder", "pearlWalk", "pearlClimb", "pearlWait", "pearlHang"]);
const ladderHeightOf = (elf, scale) => (groundScreenY() - cellToScreen(elf.hole.x, elf.hole.y).y) / scale;

// On its way to a high gap, the elf asks for someone to hold its ladder.
export function askForHolderIfHigh(elf, scale) {
  if (EXPERIENCE.ladderHolding && elf.hole && ladderHeightOf(elf, scale) > TEAMWORK.holdHeight && Math.random() < traitsOf(elf).asks) { postRequest("holdLadder", elf); elf.askedHoldAt = performance.now() / 1000; speak(elf, "askHold", { group: "ask", other: nearestFriend(elf) }); }
}
export function stopAskingForHolder(elf) {
  if (requests.some((request) => request.kind === "holdLadder" && request.from === elf && !request.takenBy)) { learnFromSilence(elf); speak(elf, "nobodyCame"); }
  closeRequestsFrom(elf);
  elf.helpedBy = null;
}

// A free elf takes a request if it is willing (its own stable mood about this one) and it is the closest willing one.
export function answerHoldRequest(elf) {
  if (performance.now() / 1000 - (elf.heldAt ?? -Infinity) < TEAMWORK.holdBreakSeconds) return false;   // just held one: someone else's turn
  for (const request of openRequests("holdLadder")) {
    if (!request.from.hole || !LADDER_TASKS.has(request.from.task)) { closeRequestsFrom(request.from); continue; }   // the climber gave up meanwhile
    const willing = pseudoRandom(elf.index * 131 + request.from.index * 17 + Math.floor(request.from.hole.x)) < traitsOf(elf).helpful;
    if (!willing) continue;
    request.takenBy = elf;
    elf.request = request;
    elf.task = "toHold";
    speak(elf, "answerHold", { group: "answer", other: request.from });
    return true;
  }
  return false;
}
export const holderOf = (climber) => (climber.helpedBy && climber.helpedBy.task === "holding" ? climber.helpedBy : climber.heldByVisitor ? "visitor" : null);   // an elf, or the visitor's hand

// Walk to the ladder's foot, then hold it until the climber is down.
export function updateHolder(elf, walkTowards, deltaSeconds, scale) {
  const climber = elf.request?.from;
  if (!climber || !LADDER_TASKS.has(climber.task)) { if (climber) climber.helpedBy = null; elf.request = null; elf.task = "rest"; elf.heldAt = performance.now() / 1000; return; }
  const side = Math.sign(elf.x - climber.x) || 1;
  const footX = climber.x + side * TEAMWORK.holdGap * scale;
  if (elf.task === "toHold" && walkTowards(elf, footX, deltaSeconds)) { elf.task = "holding"; climber.helpedBy = elf; learnFromHelp(climber); }
  if (elf.task === "holding") { elf.x = footX; elf.facing = -side; }
}
// How fast the climber goes: faster when held, careful on a tall ladder alone.
export function climbPace(elf, scale) {
  if (holderOf(elf)) return TEAMWORK.heldClimbBoost;
  return elf.hole && ladderHeightOf(elf, scale) > TEAMWORK.holdHeight ? TEAMWORK.unheldClimbSlowdown : 1;
}

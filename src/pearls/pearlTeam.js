import { PEARLS } from "../config/pearls.js";
import { TEAMWORK } from "../config/teamwork.js";
import { ELF } from "../config/elf.js";
import { pseudoRandom } from "../helpers/math.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { crew } from "../crew/crew.js";
import { closeRequest, openRequests, postRequest, requests } from "../crew/board.js";
import { EXPERIENCE } from "../config/experience.js";
import { traitsOf } from "../crew/personalities.js";
import { learnFromHelp, learnFromSilence } from "../crew/learning/lessons.js";
import { say } from "../speech/speech.js";
import { nameOf } from "../warmth/warmth.js";
import { basketScreenX } from "./pearls.js";
import { sendPearlToTree } from "./pearlFlight.js";

// A pearl high up is a team job, one at a time: the climber goes up empty-handed and asks for a holder and for the pearl; a friend brings it and tosses it up.
export const PASS_TASKS = new Set(["pearlPassFetch", "pearlPassBring", "pearlPassToss"]);
const CLIMBER_TASKS = new Set(["pearlWalk", "pearlClimb", "pearlWait", "pearlHang"]);
const SAY_SECONDS = 2.5;

export const isHighSpot = (pearl, scale) => (groundScreenY() - cellToScreen(pearl.spot.x, pearl.spot.y).y) / scale > PEARLS.toss.maxHeight;
// someone already up (or on its way up) for a high pearl
export const highJobTaken = () => crew.some((elf) => elf.pearlHigh && CLIMBER_TASKS.has(elf.task));
// a pearl somebody is really dealing with (a reservation left by an elf pulled away is free again)
export const isReserved = (pearl) => pearl.carrier === "hand" || (pearl.carrier && (CLIMBER_TASKS.has(pearl.carrier.task) || pearl.carrier.task === "pearlFetch" || pearl.carrier.task === "pearlToss" || PASS_TASKS.has(pearl.carrier.task)));
const isWaitingForPearl = (climber) => climber?.awaitingPearl && CLIMBER_TASKS.has(climber.task);

// the climber sets off: a holder for the tall ladder, and the pearl brought up by a friend
export function askForPearlTeam(elf) {
  Object.assign(elf, { pearlHigh: true, awaitingPearl: true, waited: 0, task: "pearlWalk" });
  if (EXPERIENCE.ladderHolding) postRequest("holdLadder", elf);
  postRequest("passPearl", elf);
}

// at the ladder's foot: nobody took the pearl request, so it fetches the pearl itself
export function fetchIfNobodyPasses(elf) {
  if (!elf.awaitingPearl || requests.some((request) => request.kind === "passPearl" && request.from === elf && request.takenBy)) return false;
  closeRequest("passPearl", elf);
  learnFromSilence(elf);
  Object.assign(elf, { awaitingPearl: false, task: "pearlFetch" });
  elf.pearl.carrier = elf;
  return true;
}

// up there waiting: the pearl lands on its spot (job done), or it gives up and climbs down
export function waitForPearl(elf, deltaSeconds) {
  elf.waited += deltaSeconds;
  if (elf.pearl.state === "hung") { Object.assign(elf, { awaitingPearl: false, pearl: null, task: "climbDown" }); return; }
  if (elf.waited < PEARLS.team.passPatience || elf.pearl.state === "flying") return;
  closeRequest("passPearl", elf);
  learnFromSilence(elf);
  Object.assign(elf, { awaitingPearl: false, pearl: null, task: "climbDown" });
}

// a free elf takes the pearl request if it is willing (helpful)
export function answerPassRequest(elf) {
  for (const request of openRequests("passPearl")) {
    if (!isWaitingForPearl(request.from)) continue;
    const willing = pseudoRandom(elf.index * 613 + request.from.index * 47 + Math.floor(request.from.pearl.spot.x)) < traitsOf(elf).helpful;
    if (!willing) continue;
    request.takenBy = elf;
    Object.assign(elf, { request, task: "pearlPassFetch" });
    request.from.pearl.carrier = elf;
    say(elf, `I'll bring it, ${nameOf(request.from)}!`, SAY_SECONDS);
    return true;
  }
  return false;
}

// to the pearl, to the ladder's foot, and up it goes; if the climber gave up meanwhile, it hangs the pearl itself
export function updatePasser(elf, walkTowards, deltaSeconds, seconds, scale) {
  const climber = elf.request?.from, pearl = climber?.pearl ?? elf.pearl;
  if (!isWaitingForPearl(climber)) { takeOverThePearl(elf, pearl); return; }
  if (elf.task === "pearlPassFetch") {
    if (!walkTowards(elf, pearl.state === "fallen" ? pearl.x : basketScreenX(), deltaSeconds)) return;
    Object.assign(pearl, { state: "carried", carrier: elf });
    Object.assign(elf, { pearl, carrying: 1, task: "pearlPassBring" });
  } else if (elf.task === "pearlPassBring") {
    const holder = climber.helpedBy, side = holder ? -(Math.sign(holder.x - climber.x) || 1) : Math.sign(elf.x - climber.x) || 1;   // across from the holder, so the three don't bunch up
    if (walkTowards(elf, climber.x + side * TEAMWORK.holdGap * 2 * scale, deltaSeconds) && climber.task === "pearlWait") Object.assign(elf, { task: "pearlPassToss", tossStart: seconds, facing: -side });
  } else if (elf.task === "pearlPassToss") {
    const since = seconds - elf.tossStart;
    if (pearl.state === "carried" && since >= PEARLS.toss.release) {
      sendPearlToTree(pearl, elf.x + elf.facing * 4 * scale, elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength) * scale, seconds);
      Object.assign(elf, { carrying: 0, pearl: null });
    }
    if (since < PEARLS.toss.seconds) return;
    closeRequest("passPearl", climber);
    learnFromHelp(climber);
    Object.assign(elf, { task: "rest", request: null });
  }
}

// the climber is gone: with the pearl in hand, it hangs it itself (its own job now); empty-handed, it lets it go
function takeOverThePearl(elf, pearl) {
  elf.request = null;
  if (pearl && elf.pearl === pearl && pearl.state === "carried") { Object.assign(elf, { pearlHigh: true, awaitingPearl: false, hole: { x: pearl.spot.x, y: pearl.spot.y }, task: "pearlWalk" }); return; }
  if (pearl?.carrier === elf) pearl.carrier = null;
  Object.assign(elf, { pearl: null, carrying: 0, task: "rest" });
}

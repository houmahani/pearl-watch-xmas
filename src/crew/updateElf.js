import { TOWER_TASKS, tryTower, updateBooster, updateTower } from "./shoulderTower.js";
import { isRebuilding } from "../rebuild/rebuild.js";
import { updateSentry } from "./sentry.js";
import { updateDefender } from "./defendPearls.js";
import { GRID, inGrains } from "../config/grid.js";
import { inPixels, view } from "../world/view.js";
import { SETTINGS } from "../config/settings.js";
import { placeJobs, scoopJobs } from "../sand/elfGpuWork.js";
import { ELF, POSE_TIMES } from "../config/elf.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { holes } from "./holes.js";
import { sensingIsLive, totalMissing } from "./senseSand.js";
import { findPileNear, isClaimedByAnother } from "./claims.js";
import { chooseGap } from "./chooseGap.js";
import { leaveLadder, ladderNear, takeLadder } from "./ladders.js";
import { TEAMWORK } from "../config/teamwork.js";
import { TREE } from "../config/tree.js";
import { game } from "../game/gameState.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { updateGuard } from "./standGuard.js";
import { bowlsReadSince, grainsInBowl } from "./readBowls.js";
import { mayStartWork, sandLeft } from "./shareWork.js";
import { senseTotal } from "../senses/senses.js";
import { GATHER_TASKS, findStuckGrains, startGathering, updateGathering } from "./gatherFromBranches.js";
import { CARRIER_TASKS, answerSandRequest, askForSandIfFar, goForSandIfNobodyCame, updateCarrier, waitForSand } from "./relaySand.js";
import { answerHoldRequest, askForHolderIfHigh, climbPace, stopAskingForHolder, updateHolder } from "./holdLadder.js";
import { PILE_WAIT, REST_DELAY, calmTime, crew } from "./crew.js";
import { traitsOf } from "./personalities.js";
import { updateFinaleElf } from "./finale.js";
import { PEARL_TASKS, startPearlJob, updatePearlElf } from "../pearls/pearlJob.js";
import { updateStarOffer } from "../star/offerStar.js";
import { perchCell, updatePerch } from "./perch.js";
import { clock } from "../main.js";
import { learnFromRepair } from "./learning/lessons.js";
import { stepColdElf } from "../warmth/coldElf.js";
import { staresAtTheHand } from "../visitor/crewWariness.js";
import { speak } from "../speech/voice.js";
import { workOf } from "./readWork.js";
import { updateCatcher } from "./catchFalling.js";
import { PASS_TASKS, answerPassRequest, updatePasser } from "../pearls/pearlTeam.js";
import { keepWatch } from "./keepWatch.js";
import { updateChaser } from "../pearlCatch/pearlCatch.js";
import { stormKeepsLow, stormRush } from "../weather/stormLadders.js";
import { LADDER_FALL } from "../config/ladderFall.js";

const PROUD_FROM = 50;   // grains of its own in the tree before it boasts
export const LADDER_TOP_GAP = 30;
export const WAIT_BESIDE_LADDER = 50;   // px from the ladder where the next elf waits its turn   // px between the top of the ladder and the gap it reaches

export const LEFTOVER_WORTH_A_TRIP = inGrains(15);   // grains: fewer than this left in the bowl and it fetches more sand first (unless there is no other sand)
export const REST_TASKS = new Set(["rest", "toPerch", "climbPerch", "perched"]);
export const DONE_THRESHOLD = inGrains(30);   // grains: below this the tree counts as whole (a few stragglers are not worth a trip)
// Work while the tree is clearly broken, and after that as long as there are grains left to put back.
export function hasWork() {
  if (!sensingIsLive()) return holes.length > 0;
  return totalMissing() > DONE_THRESHOLD || (totalMissing() > 0 && sandLeft());
}
export function walkTowards(elf, targetScreenX, deltaSeconds) {
  const offScreenAllowed = elf.helper || elf.leaving;   // only those going away for good leave the screen
  const target = offScreenAllowed ? targetScreenX : Math.min(innerWidth - TREE.homeMargin, Math.max(TREE.homeMargin, targetScreenX));
  const distance = target - elf.x;
  elf.facing = Math.sign(distance) || elf.facing;
  const stepLength = Math.min(Math.abs(distance), inPixels(SETTINGS.walkSpeed) * elf.speed * elf.coldPace * traitsOf(elf).speed * deltaSeconds);
  elf.x += Math.sign(distance) * stepLength;
  return Math.abs(distance) < 1;
}
export const elfScale = (elf) => ELF.scale * elf.size * view.scale;   // grows and shrinks with the tree

export function updateElf(elf, deltaSeconds) {
  if (elf.task.startsWith("finale")) { updateFinaleElf(elf, deltaSeconds, clock.elapsedTime); return; }
  if (PEARL_TASKS.has(elf.task)) { updatePearlElf(elf, deltaSeconds); return; }
  if (elf.task === "chasePearl") { updateChaser(elf, deltaSeconds, clock.elapsedTime); return; }
  if (PASS_TASKS.has(elf.task)) { updatePasser(elf, walkTowards, deltaSeconds, clock.elapsedTime, elfScale(elf)); return; }
  if (elf.task === "starOffer") { updateStarOffer(elf, deltaSeconds, clock.elapsedTime); return; }
  // playing on the tree: if there is work, climb back down first
  if (elf.task === "toPerch" || elf.task === "climbPerch" || elf.task === "perched") {
    if (hasWork() && mayStartWork(elf, clock.elapsedTime)) {
      if (elf.task === "toPerch") { elf.task = "rest"; }
      else { elf.hole = { x: perchCell.x, y: perchCell.y }; elf.onLadder = true; elf.perched = false; elf.task = "climbDown"; return; }
    } else {
      updatePerch(elf, deltaSeconds);
      return;
    }
  }
  if (elf.task === "toHold" || elf.task === "holding") { updateHolder(elf, walkTowards, deltaSeconds * (elf.task === "toHold" ? stormRush(clock.elapsedTime) : 1), elfScale(elf)); return; }
  if (CARRIER_TASKS.has(elf.task)) { updateCarrier(elf, walkTowards, deltaSeconds, clock.elapsedTime); return; }
  if (elf.task === "waitSand") { waitForSand(elf, deltaSeconds); return; }
  if (elf.task === "guard") { updateGuard(elf, walkTowards, deltaSeconds); return; }
  if (elf.task === "conduct" || isRebuilding()) return;   // the rebuild moves them (rebuild/conductors.js); nobody wanders off meanwhile
  if (TOWER_TASKS.has(elf.task)) { updateTower(elf, walkTowards, deltaSeconds, startPainting); return; }
  if (elf.task === "boost") { updateBooster(elf, walkTowards, deltaSeconds); return; }
  if (elf.task === "sentry") { updateSentry(elf, walkTowards, deltaSeconds); return; }
  if (elf.task === "defend") { updateDefender(elf, walkTowards, deltaSeconds, clock.elapsedTime); return; }
  if (elf.task === "catchFalling") { updateCatcher(elf, walkTowards, deltaSeconds, clock.elapsedTime, elfScale(elf)); return; }
  if (GATHER_TASKS.has(elf.task)) { updateGathering(elf, deltaSeconds, elfScale(elf)); return; }
  if (elf.task === "rest") {
    if (stepColdElf(elf, walkTowards, deltaSeconds)) return;   // ill at home, or going home for good
    if (game.phase === "won" || game.phase === "card") { walkTowards(elf, elf.home, deltaSeconds); return; }   // the night is over: no more work
    elf.lookout = false;
    if (answerHoldRequest(elf) || answerSandRequest(elf) || answerPassRequest(elf)) return;
    if (sensingIsLive()) {
      if (hasWork()) {
        if (!bowlsReadSince(elf.placedAt)) return;   // wait to know what is left in its bowl
        // not needed yet (or not reacted yet): stays home
        if (!mayStartWork(elf, clock.elapsedTime)) {
          if (startPearlJob(elf, clock.elapsedTime)) return;   // not needed for the repair: on with the pearls
          elf.hole = null; if (!keepWatch(elf, walkTowards, deltaSeconds, elfScale(elf))) walkTowards(elf, elf.home, deltaSeconds); return;
        }
        if (!crew.some((other) => PEARL_TASKS.has(other.task)) && startPearlJob(elf, clock.elapsedTime)) return;   // one of them always keeps on with the pearls
        const gap = chooseGap(elf);
        if (gap) {
          elf.hole = gap;
          // grains left from the last gap: straight on to this one
          if (grainsInBowl(elf) > 0 && (grainsInBowl(elf) >= LEFTOVER_WORTH_A_TRIP || senseTotal("loose") < 1)) { elf.carrying = grainsInBowl(elf); elf.task = "toTree"; askForHolderIfHigh(elf, elfScale(elf)); return; }
          elf.pileColumn = findPileNear(gap.x);
          if (elf.pileColumn !== null) {
            elf.waited = 0;
            if (askForSandIfFar(elf)) { askForHolderIfHigh(elf, elfScale(elf)); return; }
            elf.task = "toPile";
            elf.willTrip = Math.random() < traitsOf(elf).tripChance;   // the clumsy one sometimes trips on the way
            return;
          }
          // nothing on the ground: give falling grains a moment, then pick the ones stuck in the branches
          elf.waited += deltaSeconds;
          if (elf.waited < PILE_WAIT) return;
          elf.gather = findStuckGrains(elf, gap.x);
          if (elf.gather) { elf.waited = 0; elf.pileColumn = Math.round(elf.gather.x); elf.task = "toPile"; return; }
        }
      } else holes.length = 0;
    } else {
      // sensing not available: take a place the visitor hit that nobody else has
      const hole = holes.find((candidate) => !isClaimedByAnother(candidate.x, elf));
      if (hole) {
        elf.hole = hole;
        elf.pileColumn = Math.min(GRID.width - 1, Math.round(hole.x + 8));
        elf.task = "toPile";
        return;
      }
    }
    if (startPearlJob(elf, clock.elapsedTime)) return;   // on with the evening's job
    elf.hole = null;
    if (keepWatch(elf, walkTowards, deltaSeconds, elfScale(elf))) return;   // the others are at work: it watches for magpies
    const atHome = walkTowards(elf, elf.home, deltaSeconds);   // nothing to do: go back to its spot and sit
    if (atHome && elf.restStyle === "perch" && calmTime > REST_DELAY && !staresAtTheHand()) elf.task = "toPerch";   // with a breaker about, it stays down
    return;
  }
  const holeScreen = elf.hole ? cellToScreen(elf.hole.x, elf.hole.y) : { x: elf.x, y: groundScreenY() };   // no gap any more (the night ended): only the way down is left
  if (elf.task === "toPile") {
    const pileX = cellToScreen(elf.pileColumn, GRID.height).x;
    if (elf.willTrip && Math.abs(pileX - elf.x) < 120) {
      elf.willTrip = false;
      elf.tripStart = clock.elapsedTime;
      elf.tripUntil = clock.elapsedTime + POSE_TIMES.tripSeconds;
      elf.frozenUntil = elf.tripUntil;
      return;
    }
    if (walkTowards(elf, pileX, deltaSeconds)) {
      if (elf.gather) { startGathering(elf, elfScale(elf)); return; }
      scoopJobs.push({ column: elf.pileColumn, elfIndex: elf.index });
      elf.carrying = SETTINGS.bowlSize;   // only used to choose the "carry" pose
      elf.task = "toTree";
      askForHolderIfHigh(elf, elfScale(elf));
    }
  } else if (elf.task === "toTree") {
    if (walkTowards(elf, holeScreen.x, deltaSeconds)) {
      if (goForSandIfNobodyCame(elf)) return;
      // within arm's reach: paint from the ground; otherwise fetch the ladder
      const reach = (ELF.legLength + ELF.bodyHeight + ELF.armLength) * elfScale(elf);
      if (!elf.awaitingSand && tryTower(elf, groundScreenY() - holeScreen.y, reach, elfScale(elf))) return;   // just out of reach: a friend's shoulders
      elf.onLadder = groundScreenY() - holeScreen.y > reach;
      elf.climb = 0;
      if (elf.onLadder) startLadder(elf, holeScreen.y);
      else if (elf.awaitingSand) { elf.task = "waitSand"; elf.waited = 0; }
      else startPainting(elf);
    }
  } else if (elf.task === "waitLadder") {
    // its turn: walk to the ladder's foot and climb; tired of waiting, it puts up its own a step aside
    if (clock.elapsedTime - elf.waitSince > TEAMWORK.waitLadderGiveUp) {
      const towardsTrunk = Math.sign(cellToScreen(treeGeometry().centreX, GRID.height).x - elf.waitingFor.x) || 1;   // never out into the sky
      elf.x = elf.waitingFor.x + towardsTrunk * inPixels(TEAMWORK.ownLadderAside);
      takeLadder(elf, holeScreen.y, elfScale(elf), { own: true });
      Object.assign(elf, { task: "climbUp", climb: 0, waitingFor: null });
    } else if (!elf.waitingFor.user && walkTowards(elf, elf.waitingFor.x, deltaSeconds)) startLadder(elf, holeScreen.y);
  } else if (elf.task === "climbUp") {
    const fullTop = Math.max(0, groundScreenY() - holeScreen.y - inPixels(LADDER_TOP_GAP)) / elfScale(elf);
    const ladderTop = stormKeepsLow(elf, clock.elapsedTime) ? Math.min(fullTop, Math.max(elf.climb, LADDER_FALL.storm.lowRung)) : fullTop;   // in a storm, on the low rungs until someone holds it
    elf.climb = Math.min(ladderTop, elf.climb + inPixels(SETTINGS.climbSpeed) * elf.speed * climbPace(elf, elfScale(elf)) * deltaSeconds / elfScale(elf));
    if (ladderTop < fullTop) return;
    if (elf.climb >= ladderTop && elf.awaitingSand) { elf.task = "waitSand"; elf.waited = 0; }
    else if (elf.climb >= ladderTop) { elf.task = "paint"; elf.timer = SETTINGS.paintTime * traitsOf(elf).paintBoost; }
  } else if (elf.task === "paint") {
    elf.timer -= deltaSeconds;
    if (elf.timer <= 0) {
      placeJobs.push({ x: elf.hole.x, y: elf.hole.y, elfIndex: elf.index });
      elf.placedAt = clock.elapsedTime;
      learnFromRepair(elf);
      const grains = workOf(elf).standing;
      if (grains >= PROUD_FROM) speak(elf, "proud", { grains });   // its own grains, counted on the GPU
      elf.lastHole = { x: elf.hole.x, y: elf.hole.y };
      if (!sensingIsLive() && elf.hole.estimate !== undefined) {
        elf.hole.estimate -= elf.carrying > 0 ? SETTINGS.bowlSize : 0;
        if (elf.carrying === 0 || elf.hole.estimate <= 0) holes.splice(holes.indexOf(elf.hole), 1);
      }
      elf.carrying = 0;
      elf.task = elf.onLadder ? "climbDown" : elf.onTower ? "towerDown" : "rest";
      if (!elf.onLadder) stopAskingForHolder(elf);
      if (!elf.onLadder) admireIfPerfectionist(elf);
    }
  } else if (elf.task === "climbDown") {
    const slideBoost = traitsOf(elf).slides ? 3 : 1;   // the eager one slides down
    elf.climb = Math.max(0, elf.climb - inPixels(SETTINGS.climbSpeed) * 1.5 * slideBoost * elf.speed * deltaSeconds / elfScale(elf));
    if (elf.climb <= 0) { elf.task = "rest"; leaveLadder(elf, clock.elapsedTime); stopAskingForHolder(elf); admireIfPerfectionist(elf); }
  }
}

// Climb the ladder already standing here, put up a new one, or wait in line beside the one in use.
function startLadder(elf, topScreenY) {
  const outcome = takeLadder(elf, topScreenY, elfScale(elf));
  if (outcome === "climb") { elf.task = "climbUp"; elf.climb = 0; return; }
  elf.waitingFor = ladderNear(elf.x);
  if (elf.task !== "waitLadder") elf.waitSince = clock.elapsedTime;
  elf.task = "waitLadder";
  // in line on the side where nobody is holding the ladder
  const holder = elf.waitingFor.user?.helpedBy;
  const side = holder ? -Math.sign(holder.x - elf.waitingFor.x) || 1 : Math.sign(elf.x - elf.waitingFor.x) || 1;
  elf.x = elf.waitingFor.x + side * inPixels(WAIT_BESIDE_LADDER);
}
function startPainting(elf) { elf.task = "paint"; elf.timer = SETTINGS.paintTime * traitsOf(elf).paintBoost; }
// the perfectionist steps back to look at the work before the next job
export function admireIfPerfectionist(elf) {
  if (!traitsOf(elf).admires) return;
  elf.admireUntil = clock.elapsedTime + 0.7;
  elf.frozenUntil = elf.admireUntil;
}

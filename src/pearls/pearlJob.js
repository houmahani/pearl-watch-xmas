import { EXPERIENCE } from "../config/experience.js";
import { PEARLS } from "../config/pearls.js";
import { ELF } from "../config/elf.js";
import { SETTINGS } from "../config/settings.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { inPixels } from "../world/view.js";
import { crew } from "../crew/crew.js";
import { LADDER_TOP_GAP, elfScale, walkTowards } from "../crew/updateElf.js";
import { basketScreenX, pearls } from "./pearls.js";
import { sendPearlToTree } from "./pearlFlight.js";
import { clock } from "../main.js";
import { climbPace } from "../crew/holdLadder.js";
import { askForPearlTeam, fetchIfNobodyPasses, highJobTaken, isHighSpot, isReserved, waitForPearl } from "./pearlTeam.js";

const basket = { nextAt: 0 };   // when the next pearl may leave the basket (open outside the game: try mode)
// the night starts: the first pearl leaves the basket a moment later, then one every so often
export function paceBasketFrom(seconds) { basket.nextAt = seconds + PEARLS.basketPace.firstAfter; }

export const PEARL_TASKS = new Set(["pearlFetch", "pearlWalk", "pearlClimb", "pearlWait", "pearlHang", "pearlToss"]);

// With nothing to repair, a free elf takes a pearl (from the snow first, else from the basket) to hang it on the tree.
// A high one is a team job, and only one at a time, so the elves don't all crowd under the tip (pearlTeam.js).
export function startPearlJob(elf, seconds) {
  if (elf.helper || seconds < elf.frozenUntil) return false;
  if (crew.filter((other) => PEARL_TASKS.has(other.task)).length >= PEARLS.workers) return false;
  const scale = elfScale(elf), highTaken = highJobTaken();
  const basketOpen = seconds >= basket.nextAt;
  const free = pearls.filter((pearl) => !isReserved(pearl) && (pearl.state === "fallen" || (pearl.state === "basket" && basketOpen)) && !(highTaken && isHighSpot(pearl, scale)));
  const pearl = free.find((candidate) => candidate.state === "fallen") ?? free.sort((first, second) => second.spot.y - first.spot.y)[0];   // from the bottom up, so the star crowns it
  if (!pearl) return false;
  if (pearl.state === "basket") basket.nextAt = seconds + PEARLS.basketPace.everySeconds;
  pearl.carrier = elf;
  Object.assign(elf, { pearl, hole: { x: pearl.spot.x, y: pearl.spot.y }, pearlHigh: false, awaitingPearl: false, task: "pearlFetch" });
  if (EXPERIENCE.pearlTeam && isHighSpot(pearl, scale)) askForPearlTeam(elf);   // straight to the tree, empty-handed: a friend brings the pearl
  return true;
}

export function updatePearlElf(elf, deltaSeconds) {
  const pearl = elf.pearl, scale = elfScale(elf);
  const spotScreen = cellToScreen(pearl.spot.x, pearl.spot.y);
  if (elf.task === "pearlFetch") {
    if (!walkTowards(elf, pearl.state === "fallen" ? pearl.x : basketScreenX(), deltaSeconds)) return;
    pearl.state = "carried";
    elf.carrying = 1;
    elf.task = "pearlWalk";
  } else if (elf.task === "pearlWalk") {
    if (!walkTowards(elf, spotScreen.x - ELF.facing * 3 * scale, deltaSeconds)) return;
    if (fetchIfNobodyPasses(elf)) return;
    const reach = (ELF.legLength + ELF.bodyHeight + ELF.armLength) * scale;
    elf.onLadder = groundScreenY() - spotScreen.y > reach;
    elf.climb = 0;
    if (elf.onLadder && (groundScreenY() - spotScreen.y) / scale <= PEARLS.toss.maxHeight) {   // not too high: tossed up, no ladder
      Object.assign(elf, { task: "pearlToss", onLadder: false, tossStart: clock.elapsedTime, facing: Math.sign(spotScreen.x - elf.x) || elf.facing });
      return;
    }
    elf.timer = PEARLS.hangSeconds;
    elf.task = elf.onLadder ? "pearlClimb" : "pearlHang";
  } else if (elf.task === "pearlClimb") {
    const ladderTop = Math.max(0, groundScreenY() - spotScreen.y - inPixels(LADDER_TOP_GAP)) / scale;
    elf.climb = Math.min(ladderTop, elf.climb + inPixels(SETTINGS.climbSpeed) * elf.speed * climbPace(elf, scale) * deltaSeconds / scale);
    if (elf.climb >= ladderTop) elf.task = elf.awaitingPearl ? "pearlWait" : "pearlHang";
  } else if (elf.task === "pearlWait") {
    waitForPearl(elf, deltaSeconds);
  } else if (elf.task === "pearlToss") {
    const since = clock.elapsedTime - elf.tossStart;
    if (pearl.state === "carried" && since >= PEARLS.toss.release) {
      sendPearlToTree(pearl, elf.x + elf.facing * 4 * scale, elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength) * scale, clock.elapsedTime);
      elf.carrying = 0;
    }
    if (since >= PEARLS.toss.seconds) { elf.pearl = null; elf.task = "rest"; }
  } else if (elf.task === "pearlHang") {
    elf.timer -= deltaSeconds;
    if (elf.timer > 0) return;
    Object.assign(pearl, { state: "hung", carrier: null, hungAt: performance.now() / 1000 });
    elf.pearl = null;
    elf.carrying = 0;
    elf.task = elf.onLadder ? "climbDown" : "rest";
  }
}

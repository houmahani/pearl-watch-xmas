import { GAME } from "../config/game.js";
import { lerp } from "../helpers/math.js";
import { evening } from "../evening/eveningClock.js";
import { holdsCloud, isRebuilding, releaseCloud } from "../rebuild/rebuild.js";
import { crew, createElf } from "../crew/crew.js";
import { requests } from "../crew/board.js";
import { ladders } from "../crew/ladders.js";
import { resetCelebration } from "./celebrateTheNight.js";
import { stopEndFireworks } from "../wonders/endFireworks.js";
import { game } from "./gameState.js";
import { pearls } from "../pearls/pearls.js";

const RENEW = GAME.renew;
const renewal = { stage: "idle", since: 0, fromProgress: 1, then: null };
const easeInOut = (share) => share * share * (3 - 2 * share);

// "Play again": still at night, the four pull the burst tree home (each its part, in its colour); once it stands, the night turns back
// into the afternoon (the dots back to their own colour and size) and only then does the new night start (then).
export function renewTheTree(seconds, then) {
  game.phase = "renewing";
  resetCelebration();
  stopEndFireworks();
  requests.length = 0;
  ladders.length = 0;
  crew.forEach((elf, index) => { crew[index] = createElf(elf.index, { x: elf.x, y: elf.y, home: elf.home, traits: elf.traits }); });   // fresh, free to take their parts
  for (const pearl of pearls) Object.assign(pearl, { state: "later", carrier: null, flight: null, blownOff: false });   // the night's pearls are put away: the new night starts with two
  Object.assign(renewal, { stage: holdsCloud() ? "rebuild" : "dawn", since: seconds, fromProgress: evening.progress, then });
  releaseCloud(seconds);
}

export function stepRenewal(seconds) {
  if (game.phase !== "renewing") return;
  if (renewal.stage === "rebuild") {
    if (isRebuilding()) return;
    Object.assign(renewal, { stage: "dawn", since: seconds, fromProgress: evening.progress });
  }
  const share = Math.min(1, (seconds - renewal.since) / RENEW.dawnSeconds);
  evening.progress = lerp(renewal.fromProgress, GAME.firstDusk, easeInOut(share));   // the night turns back into the afternoon
  if (share < 1) return;
  renewal.stage = "idle";
  renewal.then?.();
}


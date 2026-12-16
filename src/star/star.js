import { STAR } from "../config/pearls.js";
import { crew } from "../crew/crew.js";
import { finale, topTipCell } from "../crew/finale.js";
import { hasWork } from "../crew/updateElf.js";
import { evening } from "../evening/eveningClock.js";
import { cellToScreen } from "../world/screenMapping.js";
import { allPearlsHung } from "../pearls/pearls.js";
import { announceVerdict } from "../verdict/verdict.js";
import { starWave } from "./starWave.js";
import { belief } from "../visitor/visitorBelief.js";
import { PLAY } from "../config/play.js";
import { offerStar, stepStarFlight } from "./offerStar.js";

// The evening's goal: the star waits at the tip as an outline; once every pearl hangs and night has come, an elf holds it out to a visitor the elves trust (offerStar.js), or carries it up itself.
export const star = { state: "waiting", placedAt: -Infinity, offeredBy: null, offeredAt: null, flight: null, x: 0, y: 0 };
if (import.meta.env.DEV) window.star = star;   // debug

export function checkForStar(seconds) {
  starWave.value = seconds - star.placedAt;
  stepStarFlight(seconds);
  if (STAR.onlyAtTheEnd || star.state !== "waiting" || finale.elf || !allPearlsHung() || evening.progress < STAR.nightFrom || hasWork()) return;
  const tipScreen = cellToScreen(topTipCell.x, topTipCell.y);
  const candidates = crew.filter((elf) => !elf.helper && elf.task === "rest" && seconds >= elf.frozenUntil);
  if (!candidates.length) return;
  candidates.sort((first, second) => Math.abs(first.x - tipScreen.x) - Math.abs(second.x - tipScreen.x));
  if (PLAY.star.trustedLabels.includes(belief.label)) { offerStar(candidates[0], seconds); return; }
  finale.elf = candidates[0];
  finale.star = true;
  finale.elf.task = "finaleWalk";
  finale.elf.carrying = 1;
  star.state = "carried";
}

// the elf has reached the top
export function placeStar(seconds) {
  star.state = "up";
  star.placedAt = seconds;
  finale.cheerUntil = seconds + STAR.cheerSeconds;
  announceVerdict("star");
}

// midnight with too few pearls: the star tries to light at the tip, sputters and goes out (a tease for the next try)
export function teaseStar(seconds) {
  star.state = "tease";
  star.teasedAt = seconds;   // not placedAt: no wave of light runs down the tree
}

// how much every pearl flares as the star goes up (0–1)
export function pearlFlare(seconds) {
  const share = (seconds - star.placedAt) / STAR.flareSeconds;
  return share < 0 || share > 1 ? 0 : Math.sin(share * Math.PI);
}

import { briefingOn } from "../game/briefTheCrew.js";
import { BIRD } from "../config/bird.js";
import { crew } from "../crew/crew.js";
import { totalMissing } from "../crew/senseSand.js";
import { WORKING_TASKS } from "../crew/shareWork.js";
import { magpies } from "../threats/magpie/magpies.js";
import { pressureNow } from "../game/director.js";
import { isBlowing } from "../weather/gust.js";
import { flight, launchFlight } from "./bird.js";

const sent = new Set();   // the moments already used tonight
// the stage is clear: no magpie about, no wind, the tree whole, no elf repairing: all eyes on the birds and on the elves who count what they broke
const stageIsClear = (seconds) => !magpies.some((magpie) => magpie.stage !== "flee") && !isBlowing(seconds) && totalMissing() < BIRD.moments.wholeBelow && !crew.some((elf) => WORKING_TASKS.has(elf.task));

// Tonight's flocks (BIRD.moments): each waits inside its window for the best moment, a clear stage, or goes at the window's end whatever happens.
export function stepBirdMoments(seconds) {
  if (flight.flying || pressureNow() >= 1 || briefingOn(seconds)) return;   // never over the elves' briefing
  const share = pressureNow();
  BIRD.moments.windows.forEach((window, index) => {
    if (sent.has(index) || share < window.from) return;
    if (!stageIsClear(seconds) && share < window.until) return;
    sent.add(index);
    launchFlight(seconds, true);
    if (import.meta.env.DEV) console.log(`[bird] a flock at ${Math.round(share * 100)}% of the night${share >= window.until ? " (window over)" : " (the stage is clear)"}`);
  });
}
export const resetBirdMoments = () => sent.clear();

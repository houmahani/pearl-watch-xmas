import { CATCH } from "../config/pearlCatch.js";
import { SETTINGS } from "../config/settings.js";
import { CATCH_LINES } from "../data/pearlCatchLines.js";
import { crew } from "../crew/crew.js";
import { traitsOf } from "../crew/personalities.js";
import { inPixels } from "../world/view.js";
import { nameOf } from "../warmth/warmth.js";
import { say } from "../speech/speech.js";
import { catcherTraitsOf, handsY, isFreeToCatch } from "./catcherTraits.js";
import { landingX, secondsToFallTo } from "./fallTime.js";

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
// px/s this elf runs at, after a pearl
export const runSpeedOf = (elf) => inPixels(SETTINGS.walkSpeed) * elf.speed * traitsOf(elf).speed * CATCH.runFactor * catcherTraitsOf(elf).runBoost;

// how long this elf needs to get its hands under the pearl (its reaction, then the run), and how long the pearl takes to get there
function timesFor(elf, pearl) {
  const runPixels = Math.max(0, Math.abs(landingX(pearl, handsY(elf)) - elf.x) - inPixels(CATCH.catchReach));
  return { needSeconds: catcherTraitsOf(elf).reactionSeconds + runPixels / runSpeedOf(elf), fallSeconds: secondsToFallTo(pearl, handsY(elf)) };
}

// A magpie dropped a pearl: each free elf weighs whether it can get there in time (with its own optimism) and looks at its friends.
// The best placed goes ("Mine!"); one clearly worse placed leaves it to it ("Go Pip!"), unless it is the kind to race anyway ("No, mine!"); one too far says so.
export function decideWhoChases(pearl, seconds) {
  const free = crew.filter((elf) => isFreeToCatch(elf, seconds)).map((elf) => ({ elf, ...timesFor(elf, pearl) }));
  if (import.meta.env.DEV) console.log(`[elf] ${free.length} free to run for it (${crew.map((elf) => `${nameOf(elf)}: ${elf.task}${elf.carrying ? ", carrying" : ""}${seconds < elf.frozenUntil ? ", frozen" : ""}`).join(" · ")})`);
  const canMakeIt = free.filter(({ elf, needSeconds, fallSeconds }) => needSeconds <= fallSeconds * catcherTraitsOf(elf).optimism);
  const best = canMakeIt.sort((one, other) => one.needSeconds - other.needSeconds)[0];
  for (const { elf, needSeconds, fallSeconds } of free) {
    const inTime = canMakeIt.some((candidate) => candidate.elf === elf);
    const close = best && needSeconds <= best.needSeconds + CATCH.raceMargin;
    const races = inTime && !close && Math.random() < catcherTraitsOf(elf).competeChance;
    const goes = inTime && (close || races);
    const words = !inTime ? pick(CATCH_LINES.tooFar) : goes ? pick(races ? CATCH_LINES.race : CATCH_LINES.mine) : CATCH_LINES.leaveTo(nameOf(best.elf));
    say(elf, words, CATCH.bubbleSeconds, { together: true });
    if (import.meta.env.DEV) console.log(`[elf] ${nameOf(elf)} ${goes ? "runs for" : "leaves"} the pearl: "${words}" (needs ${needSeconds.toFixed(2)} s, has ${fallSeconds.toFixed(2)} s)`);
    if (!goes) continue;
    if (elf.task === "pearlFetch" && elf.pearl) { elf.pearl.carrier = null; elf.pearl = null; }   // it drops what it was going for
    Object.assign(elf, { task: "chasePearl", chasing: pearl, chaseFrom: seconds + catcherTraitsOf(elf).reactionSeconds, hole: null, marvel: null, frozenUntil: seconds });
  }
}

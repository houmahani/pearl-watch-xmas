import { EXPERIENCE } from "../config/experience.js";
import { pointer } from "../input/drag.js";
import { sandUnder } from "./fallenSand.js";
import { giveSand, sandRecipientNear } from "./giveSand.js";
import { launchGift } from "./drawGifts.js";
import { noteHelpEvidence } from "./visitorBelief.js";
import { thankElf } from "./thank.js";
import { answerHelp } from "../wonder/answerHelp.js";

// A click on the fallen sand: the grains there go to the elf that needs them most nearby, who waves its thanks.
export function answerTaps(seconds) {
  if (!EXPERIENCE.helpClicks) { pointer.taps.length = 0; return; }   // switched off: the one gesture is a tap on a magpie
  for (const tap of pointer.taps) {
    if (tap.intent === "break" || tap.intent === "shooBird" || tap.intent === "catch") continue;
    const column = sandUnder(tap.x, tap.y);
    if (column === null) continue;
    const elf = sandRecipientNear(tap.x);
    if (!elf) continue;
    giveSand(elf, column);
    launchGift(tap, elf, seconds);
    noteHelpEvidence(seconds);
    thankElf(elf, seconds);
    answerHelp(elf, seconds);
  }
  pointer.taps.length = 0;
}

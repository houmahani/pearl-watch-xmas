import { MAGPIE } from "../../config/magpies.js";
import { drawCatchRing } from "../../play/drawCatchRing.js";
import { drawHandWord } from "../../draw/drawHandWord.js";
import { magpies } from "./magpies.js";

// Until the visitor has shooed one magpie: a ring pulsing round the coming magpie and "tap to shoo!", for those who skipped the card.
export const firstMagpie = { shooed: false };
export function drawFirstMagpieHint(seconds) {
  if (firstMagpie.shooed) return;
  const magpie = magpies.find((candidate) => candidate.shooedAt === null && candidate.stage !== "flee" && !candidate.king);
  if (!magpie) return;
  drawCatchRing(magpie.x, magpie.y, seconds, MAGPIE.hint.ringPixels);
  drawHandWord(MAGPIE.hint.words, magpie.x, magpie.y + MAGPIE.hint.ringPixels + MAGPIE.hint.wordPixels, MAGPIE.hint.wordPixels);
}

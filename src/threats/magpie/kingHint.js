import { MAGPIE } from "../../config/magpies.js";
import { REBUILD_LINES } from "../../data/rebuildLines.js";
import { drawCatchRing } from "../../play/drawCatchRing.js";
import { drawHandWord } from "../../draw/drawHandWord.js";
import { say } from "../../speech/speech.js";
import { coreElves } from "../../warmth/warmth.js";
import { magpies } from "./magpies.js";

const COMING = new Set(["arrive", "eye", "dive"]);

// The magpie king comes: an elf cries out, and words under it say what it is, so a tap that does nothing reads as "too big", not as broken.
export function announceKing() {
  const awake = coreElves().filter((elf) => !elf.ill);
  const elf = awake[Math.floor(Math.random() * awake.length)];
  say(elf, REBUILD_LINES.kingComing[Math.floor(Math.random() * REBUILD_LINES.kingComing.length)], MAGPIE.king.announceSeconds, { urgent: true });
}

export function drawKingHint(seconds) {
  const king = magpies.find((magpie) => magpie.king && COMING.has(magpie.stage));
  if (!king) return;
  const hint = MAGPIE.king.hint;
  drawCatchRing(king.x, king.y, seconds, hint.ringPixels);
  const wordsY = Math.min(king.y + hint.ringPixels + hint.wordPixels, innerHeight - hint.wordPixels * 2);   // kept on screen
  const wordsX = Math.min(Math.max(king.x, hint.edgePixels), innerWidth - hint.edgePixels);   // never cut by the screen's edge
  REBUILD_LINES.kingWords.forEach((words, line) => drawHandWord(words, wordsX, wordsY + line * hint.wordPixels * hint.lineGap, hint.wordPixels));
}

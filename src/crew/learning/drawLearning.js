import { context } from "../../draw/overlay.js";
import { ELF, PUPPET_PALETTE } from "../../config/elf.js";
import { LEARNING_SHOWN_ABOVE } from "../../config/learning.js";
import { groundScreenY } from "../../world/screenMapping.js";
import { crew } from "../crew.js";
import { elfScale } from "../updateElf.js";
import { driftOf, learnableTraits } from "./driftTraits.js";
import { workOf } from "../readWork.js";

const TRAIT_LABELS = { size: "big holes", height: "high up", distance: "long walks", crowd: "company", danger: "the hand", continuity: "habit", ladder: "ladders", helpful: "helps", guard: "guards", asks: "asks" };
const LABEL_FONT = "10px ui-monospace, monospace";
const LINE_HEIGHT = 11;     // px
const BAR_HALF_WIDTH = 18;  // px: a drift as wide as its whole room
const BAR_HEIGHT = 3;       // px
const LABEL_WIDTH = 62;     // px before the bar
const ABOVE_HEAD = 10;      // px between the hat and the lowest line

// With the senses view: above each elf, its own grains in the tree (and how many the hand and the world broke), and how far its traits have drifted (bar right = more, left = less).
export function drawLearning() {
  context.font = LABEL_FONT;
  context.fillStyle = PUPPET_PALETTE.ink;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = 1;
  for (const elf of crew) {
    const drifts = learnableTraits(elf).map((trait) => [trait, driftOf(elf, trait)]).filter(([, drift]) => Math.abs(drift) > LEARNING_SHOWN_ABOVE);
    const scale = elfScale(elf);
    const footY = elf.climb > 0 ? groundScreenY() - elf.climb * scale : elf.y;
    const bottom = footY - (ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2 + ELF.hatHeight) * scale - ABOVE_HEAD;
    const left = elf.x - (LABEL_WIDTH + BAR_HALF_WIDTH) / 2;
    drifts.forEach(([trait, drift], lineIndex) => {
      const y = bottom - (drifts.length - 1 - lineIndex) * LINE_HEIGHT;
      context.fillText(TRAIT_LABELS[trait], left, y);
      const centreX = left + LABEL_WIDTH + BAR_HALF_WIDTH;
      context.fillRect(Math.min(centreX, centreX + drift * BAR_HALF_WIDTH), y - BAR_HEIGHT - 1, Math.abs(drift) * BAR_HALF_WIDTH, BAR_HEIGHT);
      context.beginPath();
      context.moveTo(centreX, y - BAR_HEIGHT - 3);
      context.lineTo(centreX, y + 1);
      context.stroke();
    });
    const work = workOf(elf);
    context.fillText(`${elf.personality} · ${work.standing} mine · broken ${work.brokenByHand} hand, ${work.brokenByWorld} world`, left, bottom - drifts.length * LINE_HEIGHT);
  }
}

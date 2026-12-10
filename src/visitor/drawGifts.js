import { context } from "../draw/overlay.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { VISITOR } from "../config/visitor.js";
import { inPixels } from "../world/view.js";
import { groundScreenY } from "../world/screenMapping.js";
import { pseudoRandom } from "../helpers/math.js";
import { elfScale } from "../crew/updateElf.js";

const FLYING_GRAINS = 12;
const GRAIN_RADIUS = 1.3;   // px
const SPREAD = 14;          // px: how loose the little cloud of grains is at the start
const ARC_HEIGHT = 40;      // px above the straight line
const LAG = 0.3;            // share of the flight the last grain leaves late
const gifts = [];

// Sand the visitor hands to an elf: a small cloud of grains flying from the click to its hands.
export function launchGift(from, elf, seconds) {
  gifts.push({ from: { x: from.x, y: from.y }, elf, start: seconds });
}
export function drawGifts(seconds) {
  context.fillStyle = PUPPET_PALETTE.ink;
  for (let giftIndex = gifts.length - 1; giftIndex >= 0; giftIndex--) {
    const gift = gifts[giftIndex];
    const progress = (seconds - gift.start) / VISITOR.giftFlight;
    if (progress > 1) { gifts.splice(giftIndex, 1); continue; }
    const scale = elfScale(gift.elf);
    const footY = gift.elf.climb > 0 ? groundScreenY() - gift.elf.climb * scale : gift.elf.y;
    const end = { x: gift.elf.x, y: footY - (ELF.legLength + ELF.bodyHeight) * scale };
    for (let grainIndex = 0; grainIndex < FLYING_GRAINS; grainIndex++) {
      const lag = pseudoRandom(grainIndex + 5) * LAG;
      const grainProgress = Math.min(1, Math.max(0, (progress - lag) / (1 - lag)));
      const spread = inPixels(SPREAD) * (1 - grainProgress);
      const x = gift.from.x + (end.x - gift.from.x) * grainProgress + (pseudoRandom(grainIndex + 50) - 0.5) * spread;
      const y = gift.from.y + (end.y - gift.from.y) * grainProgress - Math.sin(grainProgress * Math.PI) * inPixels(ARC_HEIGHT) + (pseudoRandom(grainIndex + 90) - 0.5) * spread;
      context.beginPath();
      context.arc(x, y, inPixels(GRAIN_RADIUS), 0, Math.PI * 2);
      context.fill();
    }
  }
}

import { GIFTS } from "../config/gifts.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { groundScreenY } from "../world/screenMapping.js";
import { view } from "../world/view.js";
import { eveningLight } from "../evening/eveningLight.js";
import { giftScreenX, gifts } from "./gifts.js";

const BOW_LOOP = 0.22;   // × the gift's width

// The gifts at the tree's foot, as far as they are wrapped: a plain box, then the paper, then the ribbon, then the bow (glowing a little at night).
export function drawGifts() {
  const unit = ELF.scale * view.scale, ground = groundScreenY(), night = eveningLight.glow.value;
  for (const gift of gifts) {
    if (gift.wrapped <= 0) continue;
    const width = gift.size[0] * unit, height = gift.size[1] * unit, x = giftScreenX(gift) - width / 2, y = ground - height;
    const [paperDone, ribbonDone] = GIFTS.steps;
    context.save();
    context.lineWidth = ELF.lineWidth * 0.7 * unit;
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.fillStyle = PUPPET_PALETTE.paper;
    context.fillRect(x, y, width, height);
    const paper = Math.min(1, gift.wrapped / paperDone);
    context.fillStyle = gift.paper;
    context.fillRect(x, ground - height * paper, width, height * paper);   // the paper goes round from the bottom
    context.strokeRect(x, y, width, height);
    const ribbon = Math.max(0, Math.min(1, (gift.wrapped - paperDone) / (ribbonDone - paperDone)));
    if (ribbon > 0) drawRibbon(gift, x, y, width, height, ribbon, unit, night);
    if (gift.wrapped >= ribbonDone) drawBow(gift, x + width / 2, y, width, (gift.wrapped - ribbonDone) / (1 - ribbonDone), unit, night);
    context.restore();
  }
}

function drawRibbon(gift, x, y, width, height, share, unit, night) {
  context.save();
  context.shadowColor = gift.ribbon;
  context.shadowBlur = GIFTS.ribbonGlow * night;
  context.fillStyle = gift.ribbon;
  const band = Math.max(1.2 * unit, width * 0.12);
  context.fillRect(x + width / 2 - band / 2, y + height * (1 - share), band, height * share);
  context.fillRect(x, y + height / 2 - band / 2, width * share, band);
  context.restore();
}

function drawBow(gift, centreX, topY, width, share, unit, night) {
  const loop = width * BOW_LOOP * Math.min(1, share * 1.5);
  if (loop <= 0) return;
  context.save();
  context.shadowColor = gift.ribbon;
  context.shadowBlur = GIFTS.ribbonGlow * night;
  context.strokeStyle = gift.ribbon;
  context.lineWidth = ELF.lineWidth * 1.1 * unit;
  for (const side of [-1, 1]) {
    context.beginPath();
    context.ellipse(centreX + side * loop * 0.7, topY - loop * 0.45, loop * 0.7, loop * 0.42, side * 0.4, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

import { PEARLS } from "../config/pearls.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { view } from "../world/view.js";
import { elfNight } from "../evening/elfNight.js";
import { eveningLight } from "../evening/eveningLight.js";
import { basketScreenX, pearls } from "./pearls.js";
import { pearlFlare } from "../star/star.js";
import { elfScale } from "../crew/updateElf.js";
import { drawCatchRing } from "../play/drawCatchRing.js";

const HIGHLIGHT = "rgba(255, 255, 255, 0.85)";
const BASKET_WIDTH = 15;   // elf units
const unit = () => ELF.scale * view.scale;   // elf units → px, outside an elf's own drawing

// One pearl: a pearly sphere with a fine ink line by day; at night it glows in its own colour and breathes.
export function drawPearl(x, y, colour, seconds, flare = 0) {
  const night = eveningLight.glow.value;
  const radius = PEARLS.radius * unit();
  const breath = 1 + Math.sin(seconds * 2.1 + x * 0.05) * PEARLS.nightPulse * night;
  context.save();
  context.shadowColor = colour;
  context.shadowBlur = PEARLS.glowPixels * (night * breath + flare * 2);
  context.fillStyle = colour;
  context.beginPath();
  context.arc(x, y, radius * (1 + flare * 0.5), 0, Math.PI * 2);
  context.fill();
  if (night > 0) {   // at night a white-hot core, glowing too: a pearl must outshine the fairy-light dots around it
    context.globalAlpha = night;
    context.fillStyle = HIGHLIGHT;
    context.beginPath();
    context.arc(x, y, radius * PEARLS.nightCore, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  }
  context.shadowBlur = 0;
  context.lineWidth = ELF.lineWidth * 0.5 * unit() * (1 - night);
  context.strokeStyle = PUPPET_PALETTE.ink;
  if (night < 1) context.stroke();
  context.fillStyle = HIGHLIGHT;
  context.beginPath();
  context.arc(x - radius * 0.35, y - radius * 0.35, radius * 0.3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

// The pearls on the tree, the empty spots still waiting for one (a faint dotted ring), and the ones lying in the snow.
export function drawTreePearls(seconds) {
  const flare = pearlFlare(seconds);
  for (const pearl of pearls) {
    if (pearl.state === "hung") {
      const screen = cellToScreen(pearl.spot.x, pearl.spot.y);
      drawPearl(screen.x, screen.y, pearl.colour, seconds, flare);
    } else {
      if (pearl.state !== "later") drawEmptySpot(pearl);   // a stolen pearl leaves its empty ring for good
      if (pearl.state === "stolen") drawPearl(pearl.x, pearl.y, pearl.colour, seconds);
      if (pearl.state === "falling" || pearl.state === "fallen") drawPearl(pearl.x, pearl.y - PEARLS.radius * unit(), pearl.colour, seconds);
      if (pearl.state === "offered") drawCatchRing(pearl.x, pearl.y, seconds, PEARLS.radius * unit() * 1.6);
      if (pearl.state === "offered" || pearl.state === "flying") drawPearl(pearl.x, pearl.y, pearl.colour, seconds, pearl.state === "offered" ? 0.35 : 0);
    }
  }
}

function drawEmptySpot(pearl) {
  const screen = cellToScreen(pearl.spot.x, pearl.spot.y);
  context.save();
  context.globalAlpha = PEARLS.emptySpot;
  context.strokeStyle = elfNight.amount > 0.5 ? pearl.colour : PUPPET_PALETTE.ink;
  context.lineWidth = ELF.lineWidth * 0.45 * unit();
  context.setLineDash([1.2 * unit(), 1.8 * unit()]);
  context.beginPath();
  context.arc(screen.x, screen.y, PEARLS.radius * unit(), 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

// The basket at the tree's foot, the pearls still in it peeking out.
export function drawBasket(seconds) {
  const waiting = pearls.filter((pearl) => pearl.state === "basket" && !pearl.carrier);
  const x = basketScreenX(), ground = groundScreenY(), scale = unit();
  const width = BASKET_WIDTH * scale, height = BASKET_WIDTH * 0.5 * scale;
  waiting.slice(0, 5).forEach((pearl, order) => drawPearl(x + (order - 2) * width * 0.22, ground - height * 0.9 - (order % 2) * scale, pearl.colour, seconds));
  context.save();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = ELF.lineWidth * 0.8 * scale;
  context.beginPath();
  context.moveTo(x - width / 2, ground - height);
  context.quadraticCurveTo(x - width * 0.45, ground, x, ground);
  context.quadraticCurveTo(x + width * 0.45, ground, x + width / 2, ground - height);
  context.closePath();
  context.fill();
  context.stroke();
  context.setLineDash([scale, 1.4 * scale]);
  context.beginPath();
  context.moveTo(x - width * 0.42, ground - height * 0.5);
  context.lineTo(x + width * 0.42, ground - height * 0.5);
  context.stroke();
  context.restore();
}

// The pearl an elf is carrying, in its hand.
export function drawCarriedPearl(elf, seconds) {
  if (!elf.pearl || elf.pearl.state !== "carried" || elf.pearl.carrier !== elf) return;   // in the hands of whoever carries it (a climber waiting for it has none)
  const scale = elfScale(elf);
  const handHeight = (ELF.legLength + ELF.bodyHeight * 0.7) * scale;
  const footY = elf.onLadder && elf.climb > 0 ? groundScreenY() - elf.climb * scale : elf.y;
  drawPearl(elf.x + elf.facing * 4 * scale, footY - handHeight, elf.pearl.colour, seconds);
}

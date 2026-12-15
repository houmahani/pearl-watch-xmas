import { PUPPET_PALETTE } from "../config/elf.js";
import { context } from "./overlay.js";
import { eveningLight } from "../evening/eveningLight.js";

const NIGHT_WORDS = "rgba(255, 248, 230, 0.95)";
const handFont = (pixels) => `${pixels}px ${getComputedStyle(document.body).getPropertyValue("--hand") || "cursive"}`;

// A few handwritten words on the scene, ink by day, light at night, centred on x.
export function drawHandWord(text, x, y, pixels) {
  context.save();
  context.font = handFont(pixels);
  context.textAlign = "center";
  context.fillStyle = eveningLight.glow.value > 0.5 ? NIGHT_WORDS : PUPPET_PALETTE.ink;
  context.fillText(text, x, y);
  context.restore();
}

import { PLAY } from "../config/play.js";
import { context } from "../draw/overlay.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { eveningLight } from "../evening/eveningLight.js";

const NIGHT_RING = "rgba(255, 248, 230, 1)";

// A soft ring pulsing out round something the visitor can catch: "take me".
export function drawCatchRing(x, y, seconds, radius, { lineWidth = 1.2, strength = 0.6 } = {}) {
  const pulse = (seconds * PLAY.ring.speed) % 1;
  context.save();
  context.strokeStyle = eveningLight.glow.value > 0.5 ? NIGHT_RING : PUPPET_PALETTE.ink;   // ink on the paper by day, light at night
  context.globalAlpha = (1 - pulse) * strength;
  context.lineWidth = lineWidth;
  context.beginPath();
  context.arc(x, y, radius + pulse * PLAY.ring.pixels, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

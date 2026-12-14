import { PLAY } from "../config/play.js";
import { context } from "../draw/overlay.js";
import { pseudoRandom } from "../helpers/math.js";
import { snowball } from "./snowball.js";

const BALL = PLAY.snowball;
const LUMPS = 9;
const DRIPS = 5;
const SNOW = "rgba(246, 248, 255, A)";
const SHADE = "rgba(120, 135, 185, A)";   // its cool shadow, so it reads on pale paper too

// The snowball flying at us (growing as it comes), and its splats on the glass, sliding down a little and melting.
export function drawSnowball(seconds) {
  const ball = snowball.flying;
  if (ball && seconds >= ball.start) {
    const share = (seconds - ball.start) / BALL.flySeconds;
    const x = ball.fromX + (ball.toX - ball.fromX) * share;
    const y = ball.fromY + (ball.toY - ball.fromY) * share - Math.sin(share * Math.PI) * 60;
    drawLump(x, y, 2 + share ** 3 * BALL.splatPixels * 0.35, 1);
  }
  for (const splat of snowball.splats) drawSplat(splat, seconds);
}

function drawLump(x, y, radius, alpha) {
  context.fillStyle = SNOW.replace("A", alpha.toFixed(3));
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function drawSplat(splat, seconds) {
  const age = (seconds - splat.at) / BALL.meltSeconds;
  const alpha = Math.min(1, (1 - age) * 1.6);
  const size = BALL.splatPixels / 2;
  const slide = age * size * 0.5;
  context.save();
  context.shadowColor = SHADE.replace("A", (alpha * 0.8).toFixed(3));
  context.shadowBlur = 12;
  for (let lump = 0; lump < LUMPS; lump++) {
    const angle = pseudoRandom(splat.seed + lump) * Math.PI * 2, reach = pseudoRandom(splat.seed + lump * 3.1) * size * 0.7;
    drawLump(splat.x + Math.cos(angle) * reach, splat.y + Math.sin(angle) * reach * 0.8 + slide * 0.3, size * (0.3 + pseudoRandom(splat.seed + lump * 7.3) * 0.35), alpha);
  }
  for (let drip = 0; drip < DRIPS; drip++) {
    const across = (pseudoRandom(splat.seed + drip * 11.7) - 0.5) * size * 1.2;
    const length = size * (0.3 + pseudoRandom(splat.seed + drip * 5.3) * 0.8) * Math.min(1, age * 3) + slide;
    context.fillRect(splat.x + across - 2, splat.y, 4, length);
    drawLump(splat.x + across, splat.y + length, 3, alpha);
  }
  context.restore();
}

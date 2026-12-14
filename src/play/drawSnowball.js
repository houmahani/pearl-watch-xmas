import { PLAY } from "../config/play.js";
import { context } from "../draw/overlay.js";
import { pseudoRandom } from "../helpers/math.js";
import { snowball } from "./snowball.js";

const BALL = PLAY.snowball;
const LUMPS = 11;
const DRIPS = 6;
const CRACKS = 7;
const TRAIL = 7;
const SPRAY_SECONDS = 0.45;
const SNOW = "rgba(246, 248, 255, A)";
const SHADE = "rgba(120, 135, 185, A)";   // its cool shadow, so it reads on pale paper too
const FROST = "rgba(200, 215, 245, A)";

// The snowball flying at us: it loops up and rushes at the glass, growing huge, a trail of flakes behind; then its splat, sliding down and melting.
export function drawSnowball(seconds) {
  const ball = snowball.flying;
  if (ball && seconds >= ball.start) {
    const share = Math.min(1, (seconds - ball.start) / BALL.flySeconds);
    for (let flake = TRAIL; flake >= 0; flake--) {
      const behind = Math.max(0, share - flake * 0.035);
      const where = ballAt(ball, behind);
      if (flake === 0) drawBall(where.x, where.y, radiusAt(behind));
      else drawLump(where.x + (pseudoRandom(flake) - 0.5) * 10, where.y, radiusAt(behind) * 0.18, 0.5 * (1 - flake / TRAIL));
    }
  }
  for (const splat of snowball.splats) drawSplat(splat, seconds);
}

const ballAt = (ball, share) => ({ x: ball.fromX + (ball.toX - ball.fromX) * share, y: ball.fromY + (ball.toY - ball.fromY) * share - Math.sin(share * Math.PI) * BALL.arcPixels });
const radiusAt = (share) => 3 + share ** 4 * BALL.nearPixels;   // tiny far away, then rushing at us

// a round snowball, lit from the top left, with its cool shadow
function drawBall(x, y, radius) {
  const light = context.createRadialGradient(x - radius * 0.35, y - radius * 0.35, radius * 0.1, x, y, radius);
  light.addColorStop(0, SNOW.replace("A", "1"));
  light.addColorStop(0.7, "rgba(228, 234, 250, 1)");
  light.addColorStop(1, SHADE.replace("A", "0.9"));
  context.save();
  context.shadowColor = SHADE.replace("A", "0.5");
  context.shadowBlur = radius * 0.4;
  context.fillStyle = light;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawLump(x, y, radius, alpha) {
  context.fillStyle = SNOW.replace("A", alpha.toFixed(3));
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function drawSplat(splat, seconds) {
  const since = seconds - splat.at;
  const age = since / BALL.meltSeconds;
  const alpha = Math.min(1, (1 - age) * 1.6);
  const size = BALL.splatPixels / 2;
  const slide = age * size * 0.5;
  const squash = Math.min(1, since * 12);   // it flattens on the glass in a blink
  context.save();
  drawCracks(splat, size, alpha);
  context.shadowColor = SHADE.replace("A", (alpha * 0.8).toFixed(3));
  context.shadowBlur = 14;
  for (let lump = 0; lump < LUMPS; lump++) {
    const angle = pseudoRandom(splat.seed + lump) * Math.PI * 2, reach = pseudoRandom(splat.seed + lump * 3.1) * size * 0.75 * squash;
    drawLump(splat.x + Math.cos(angle) * reach, splat.y + Math.sin(angle) * reach * 0.8 + slide * 0.3, size * (0.3 + pseudoRandom(splat.seed + lump * 7.3) * 0.35), alpha);
  }
  for (let drip = 0; drip < DRIPS; drip++) {
    const across = (pseudoRandom(splat.seed + drip * 11.7) - 0.5) * size * 1.2;
    const length = size * (0.3 + pseudoRandom(splat.seed + drip * 5.3) * 0.8) * Math.min(1, age * 3) + slide;
    context.fillRect(splat.x + across - 2.5, splat.y, 5, length);
    drawLump(splat.x + across, splat.y + length, 4, alpha);
  }
  context.restore();
  if (since < SPRAY_SECONDS) drawSpray(splat, since / SPRAY_SECONDS);
}

// fine frost cracks running out over the glass round the splat
function drawCracks(splat, size, alpha) {
  context.strokeStyle = FROST.replace("A", (alpha * 0.7).toFixed(3));
  context.lineWidth = 1.2;
  for (let crack = 0; crack < CRACKS; crack++) {
    let angle = pseudoRandom(splat.seed + crack * 2.3) * Math.PI * 2, x = splat.x, y = splat.y;
    context.beginPath();
    context.moveTo(x, y);
    for (let step = 0; step < 5; step++) {
      angle += (pseudoRandom(splat.seed + crack * 13 + step) - 0.5) * 0.9;
      const length = size * (0.25 + pseudoRandom(splat.seed + crack + step * 3) * 0.2);
      x += Math.cos(angle) * length; y += Math.sin(angle) * length;
      context.lineTo(x, y);
    }
    context.stroke();
  }
}

// flakes bursting out from the impact
function drawSpray(splat, share) {
  for (let flake = 0; flake < BALL.sprayCount; flake++) {
    const angle = pseudoRandom(splat.seed + flake * 1.7) * Math.PI * 2;
    const reach = BALL.sprayPixels * (0.4 + pseudoRandom(splat.seed + flake * 4.1) * 0.6) * (1 - (1 - share) ** 2);
    drawLump(splat.x + Math.cos(angle) * reach, splat.y + Math.sin(angle) * reach + share * share * 60, 2 + pseudoRandom(flake) * 4, 1 - share);
  }
}

import { GUST } from "../config/weather.js";
import { context } from "../draw/overlay.js";
import { pseudoRandom } from "../helpers/math.js";
import { gust, gustStrength } from "./gust.js";

const SCREEN_MARGIN = 100;   // px past the edges the flakes come from and go to
const SLANT = 0.12;          // the streaks fall a little as they fly

// Snow streaking across the screen with the gust, each flake its own speed and height.
export function drawSnow(seconds) {
  const strength = gustStrength(seconds);
  if (strength <= 0) return;
  const blowing = seconds - gust.startedAt;
  const travel = innerWidth + SCREEN_MARGIN * 2;
  context.save();
  context.strokeStyle = GUST.flakeColour;
  context.lineCap = "round";
  for (let flakeIndex = 0; flakeIndex < gust.flakes; flakeIndex++) {
    const speedShare = 0.6 + pseudoRandom(flakeIndex * 5.7 + 2) * 0.8;
    const along = (pseudoRandom(flakeIndex * 7.1) * travel + blowing * GUST.flakeSpeed * speedShare) % travel - SCREEN_MARGIN;
    const x = gust.direction > 0 ? along : innerWidth - along;
    const y = pseudoRandom(flakeIndex * 3.3 + 1) * innerHeight * 0.9 + Math.sin(blowing * 3 + flakeIndex) * GUST.flakeWobble;
    const streak = GUST.streakLength * speedShare * gust.direction;
    context.globalAlpha = strength * (0.4 + speedShare * 0.4);
    context.lineWidth = GUST.flakeWidth * speedShare;
    context.beginPath();
    context.moveTo(x - streak, y - Math.abs(streak) * SLANT);
    context.lineTo(x, y);
    context.stroke();
  }
  context.restore();
}

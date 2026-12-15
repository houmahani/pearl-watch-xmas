import { WONDERS } from "../config/wonders.js";
import { NIGHT_DOTS } from "../config/evening.js";
import { context } from "../draw/overlay.js";
import { view } from "../world/view.js";
import { groundScreenY } from "../world/screenMapping.js";
import { scatterBits } from "../threats/projectiles/debris.js";
import { playSound } from "../sound/sounds.js";

const SETTING = WONDERS.fireworks;
const TRAIL_SPARKS = 5;
const TRAIL_STEP_PIXELS = 7;
const between = ([low, high]) => low + Math.random() * (high - low);
const pickColour = () => NIGHT_DOTS[Math.floor(Math.random() * NIGHT_DOTS.length)].colour;
const rockets = [];

// The night is won: fireworks rise from the village on both sides of the tree and bloom high above it, never touching it.
export function startEndFireworks(seconds) {
  rockets.length = 0;
  for (let index = 0; index < SETTING.count; index++) {
    const side = index % 2 === 0 ? -1 : 1;
    const fromShare = between(SETTING.fromShare);
    const x = innerWidth * (side < 0 ? fromShare : 1 - fromShare);
    rockets.push({ x, drift: (Math.random() - 0.5) * 60, launchAt: seconds + SETTING.firstAfter + Math.random() * SETTING.overSeconds, riseSeconds: between(SETTING.riseSeconds), peakY: innerHeight * between(SETTING.burstHeight), colour: pickColour(), whooshed: false });
  }
}
export const stopEndFireworks = () => { rockets.length = 0; };

export function stepEndFireworks(seconds) {
  for (let index = rockets.length - 1; index >= 0; index--) {
    const rocket = rockets[index];
    if (seconds < rocket.launchAt) continue;
    if (!rocket.whooshed) { rocket.whooshed = true; playSound("whoosh"); }
    if (seconds - rocket.launchAt < rocket.riseSeconds) continue;
    const { x, y } = rocketAt(rocket, rocket.riseSeconds);
    scatterBits(x, y, { count: SETTING.sparks, speed: SETTING.bloomPixels * view.scale, colour: rocket.colour, size: SETTING.sparkPixels * view.scale, glow: 14, upward: 0, gravity: SETTING.gravity, life: SETTING.sparkSeconds }, seconds);
    scatterBits(x, y, { count: SETTING.sparks / 2, speed: SETTING.bloomPixels * 0.5 * view.scale, colour: pickColour(), size: SETTING.sparkPixels * 0.7 * view.scale, glow: 10, upward: 0, gravity: SETTING.gravity, life: SETTING.sparkSeconds * 0.8 }, seconds);
    playSound("pop");
    rockets.splice(index, 1);
  }
}

// eased up from the snow to its burst
function rocketAt(rocket, age) {
  const share = Math.min(1, age / rocket.riseSeconds);
  const eased = 1 - (1 - share) * (1 - share);
  return { x: rocket.x + rocket.drift * eased, y: groundScreenY() + (rocket.peakY - groundScreenY()) * eased };
}

export function drawEndFireworks(seconds) {
  context.save();
  for (const rocket of rockets) {
    const age = seconds - rocket.launchAt;
    if (age < 0) continue;
    context.fillStyle = rocket.colour;
    context.shadowColor = rocket.colour;
    context.shadowBlur = 10;
    for (let spark = 0; spark < TRAIL_SPARKS; spark++) {
      const { x, y } = rocketAt(rocket, Math.max(0, age - spark * 0.03));
      context.globalAlpha = 1 - spark / TRAIL_SPARKS;
      context.beginPath();
      context.arc(x, y + spark * TRAIL_STEP_PIXELS * 0.2, 2.2 * view.scale * (1 - spark / TRAIL_SPARKS * 0.6), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

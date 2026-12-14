import { PROJECTILES } from "../../../config/projectiles.js";
import { NIGHT_DOTS } from "../../../config/evening.js";
import { context } from "../../../draw/overlay.js";
import { view } from "../../../world/view.js";
import { groundScreenY } from "../../../world/screenMapping.js";
import { knockAt } from "../../../sand/knockAt.js";
import { treeTarget } from "../../treeTarget.js";
import { scatterBits } from "../debris.js";

const SETTING = PROJECTILES.firework;
const TRAIL_SPARKS = 6;
const pickColour = () => NIGHT_DOTS[Math.floor(Math.random() * NIGHT_DOTS.length)].colour;

// A firework meant for the village that veers: up from the snow beside the tree, curving into it, a trail of sparks. Popped early, it blooms in the sky.
export const firework = {
  sounds: { launch: "whoosh", hit: "pop", burst: "pop" },
  aim: () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    return { from: { x: innerWidth * (side < 0 ? 0.08 : 0.92), y: groundScreenY() }, target: treeTarget(0.2, 0.65) };
  },
  extra: () => ({ colour: pickColour() }),
  hit: (rocket, seconds) => {
    knockAt(rocket.target.x, rocket.target.y, SETTING.knockRadius);
    scatterBits(rocket.x, rocket.y, { count: SETTING.sparks, speed: 180, colour: rocket.colour, size: 1.8 * view.scale, glow: 12, upward: 0.2 }, seconds);
  },
  burst: (rocket, seconds) => {
    scatterBits(rocket.x, rocket.y, { count: SETTING.sparks, speed: SETTING.bloomPixels * 2.2, colour: rocket.colour, size: 1.8 * view.scale, glow: 14, upward: 0, gravity: 50, life: 1.6 }, seconds);
    scatterBits(rocket.x, rocket.y, { count: SETTING.sparks / 2, speed: SETTING.bloomPixels, colour: pickColour(), size: 1.4 * view.scale, glow: 10, upward: 0, gravity: 50, life: 1.3 }, seconds);
  },
  draw: (rocket, seconds) => {
    context.save();
    context.fillStyle = rocket.colour;
    context.shadowColor = rocket.colour;
    context.shadowBlur = 10;
    for (let spark = 0; spark < TRAIL_SPARKS; spark++) {
      context.globalAlpha = 1 - spark / TRAIL_SPARKS;
      const wobble = Math.sin(seconds * 40 + spark * 2) * 2;
      context.beginPath();
      context.arc(rocket.x + wobble, rocket.y + spark * 6 * view.scale, SETTING.size * view.scale * (1 - spark / TRAIL_SPARKS * 0.6), 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  },
};

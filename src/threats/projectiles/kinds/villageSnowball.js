import { PROJECTILES } from "../../../config/projectiles.js";
import { context } from "../../../draw/overlay.js";
import { view } from "../../../world/view.js";
import { groundScreenY } from "../../../world/screenMapping.js";
import { knockAt } from "../../../sand/knockAt.js";
import { treeTarget } from "../../treeTarget.js";
import { scatterBits } from "../debris.js";

const SETTING = PROJECTILES.villageSnowball;
const SNOW = "#F6F8FF";
const SHADE = "rgba(110, 125, 180, 0.8)";   // its cool shadow, so it reads on pale paper too
const SCREEN_MARGIN = 40;

// A snowball thrown by the village children, off-screen low on either side, lobbed high at the lower tree.
export const villageSnowball = {
  sounds: { launch: "whoosh", hit: "grains", burst: "pop" },
  aim: () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    return { from: { x: side < 0 ? -SCREEN_MARGIN : innerWidth + SCREEN_MARGIN, y: groundScreenY() - 30 - Math.random() * 60 }, target: treeTarget(0.35, 0.95) };
  },
  hit: (ball, seconds) => {
    knockAt(ball.target.x, ball.target.y, SETTING.knockRadius);
    scatterBits(ball.x, ball.y, { count: 26, speed: 140, colour: SNOW, size: 2.4 * view.scale, upward: 0.4 }, seconds);
  },
  burst: (ball, seconds) => scatterBits(ball.x, ball.y, { count: 22, speed: 110, colour: SNOW, size: 2 * view.scale }, seconds),
  draw: (ball) => {
    const radius = SETTING.size * view.scale;
    context.save();
    context.shadowColor = SHADE;
    context.shadowBlur = 5;
    context.shadowOffsetY = 1.5;
    context.fillStyle = SNOW;
    context.beginPath();
    context.arc(ball.x, ball.y, radius, 0, Math.PI * 2);
    context.fill();
    context.restore();
  },
};

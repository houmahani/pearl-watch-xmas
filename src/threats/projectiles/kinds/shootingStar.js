import { PROJECTILES } from "../../../config/projectiles.js";
import { context } from "../../../draw/overlay.js";
import { view } from "../../../world/view.js";
import { cellToScreen } from "../../../world/screenMapping.js";
import { knockAt } from "../../../sand/knockAt.js";
import { treeTarget } from "../../treeTarget.js";
import { scatterBits } from "../debris.js";

const SETTING = PROJECTILES.shootingStar;
const HEAD = "#FFF6DE";
const TAIL = "rgba(255, 238, 200, ";
const TAIL_PIXELS = 160;

// A shooting star: in from high on one side, straight at the tree, a long tail of light behind it; it lands as a crater.
export const shootingStar = {
  sounds: { launch: "whoosh", hit: "ice", burst: "pop" },
  aim: () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    return { from: { x: side < 0 ? -60 : innerWidth + 60, y: innerHeight * Math.random() * 0.2 - 40 }, target: treeTarget(0.1, 0.75) };
  },
  hit: (star, seconds) => {
    knockAt(star.target.x, star.target.y, SETTING.knockRadius);
    scatterBits(star.x, star.y, { count: 40, speed: 200, colour: HEAD, size: 2 * view.scale, glow: 10, upward: 0.3 }, seconds);
  },
  burst: (star, seconds) => scatterBits(star.x, star.y, { count: 30, speed: 120, colour: HEAD, size: 1.6 * view.scale, glow: 10, gravity: 60 }, seconds),
  draw: (star) => {
    const to = cellToScreen(star.target.x, star.target.y);
    const length = Math.hypot(to.x - star.from.x, to.y - star.from.y) || 1;
    const backX = (star.from.x - to.x) / length * TAIL_PIXELS, backY = (star.from.y - to.y) / length * TAIL_PIXELS;
    context.save();
    const gradient = context.createLinearGradient(star.x, star.y, star.x + backX, star.y + backY);
    gradient.addColorStop(0, `${TAIL}0.9)`);
    gradient.addColorStop(1, `${TAIL}0)`);
    context.strokeStyle = gradient;
    context.lineWidth = SETTING.size * view.scale * 0.8;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(star.x, star.y);
    context.lineTo(star.x + backX, star.y + backY);
    context.stroke();
    context.shadowColor = HEAD;
    context.shadowBlur = 16;
    context.fillStyle = HEAD;
    context.beginPath();
    context.arc(star.x, star.y, SETTING.size * view.scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
  },
};

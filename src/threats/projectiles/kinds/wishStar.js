import { PROJECTILES } from "../../../config/projectiles.js";
import { context } from "../../../draw/overlay.js";
import { view } from "../../../world/view.js";
import { screenToWorld, worldToCell } from "../../../world/screenMapping.js";
import { grantWish } from "../../../pearls/grantWish.js";
import { scatterBits } from "../debris.js";
import { shootingStar } from "./shootingStar.js";

const SETTING = PROJECTILES.wishStar;
const GOLD = "#FFE7A8";
const SPARKLES = 50;

// A wishing star: it crosses the sky high above the tree, slowly, never touching it; tapped, it bursts into gold and grants a wish (a pearl back).
export const wishStar = {
  harmless: true,
  sounds: { launch: "whoosh", hit: null, burst: "wish" },
  aim: () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    const fromX = side < 0 ? -60 : innerWidth + 60, toX = side < 0 ? innerWidth + 60 : -60;
    const to = worldToCell(screenToWorld(toX, innerHeight * SETTING.endHeight));
    return { from: { x: fromX, y: innerHeight * SETTING.startHeight }, target: to };
  },
  hit: () => {},
  burst: (star, seconds) => {
    scatterBits(star.x, star.y, { count: SPARKLES, speed: 180, colour: GOLD, size: 2 * view.scale, glow: 14, gravity: 40 }, seconds);
    grantWish(star.x, star.y, seconds);
  },
  draw: (star) => {
    shootingStar.draw(star);
    context.save();
    context.globalCompositeOperation = "lighter";
    context.fillStyle = GOLD;
    context.shadowColor = GOLD;
    context.shadowBlur = 26;
    context.beginPath();
    context.arc(star.x, star.y, SETTING.size * view.scale * 1.4, 0, Math.PI * 2);
    context.fill();
    context.restore();
  },
};

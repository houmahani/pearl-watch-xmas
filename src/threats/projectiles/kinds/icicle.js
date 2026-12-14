import { PROJECTILES } from "../../../config/projectiles.js";
import { PUPPET_PALETTE } from "../../../config/elf.js";
import { GRID } from "../../../config/grid.js";
import { context } from "../../../draw/overlay.js";
import { view } from "../../../world/view.js";
import { cellToScreen } from "../../../world/screenMapping.js";
import { knockAt } from "../../../sand/knockAt.js";
import { treeTarget } from "../../treeTarget.js";
import { scatterBits } from "../debris.js";

const SETTING = PROJECTILES.icicle;
const ICE = "rgba(214, 236, 255, 0.95)";
const GLINT = "#FFFFFF";

// An icicle grows under a branch high in the tree, then drops straight down through it, punching a hole all the way.
export const icicle = {
  sounds: { launch: "creak", hit: "ice", burst: "ice" },
  aim: () => {
    const top = treeTarget(0.1, 0.45);
    return { from: cellToScreen(top.x, top.y), target: { x: top.x, y: Math.min(GRID.height - 2, top.y + SETTING.dropCells) }, top };
  },
  extra: () => ({ waitSeconds: SETTING.growSeconds }),
  hit: (spike, seconds) => {
    for (let step = 0; step < SETTING.dropSteps; step++) {
      const along = step / (SETTING.dropSteps - 1);
      knockAt(spike.target.x, spike.target.y - (1 - along) * SETTING.dropCells, SETTING.knockRadius);
    }
    scatterBits(spike.x, spike.y, { count: 20, speed: 120, colour: ICE, size: 1.8 * view.scale, upward: 0.6 }, seconds);
  },
  burst: (spike, seconds) => scatterBits(spike.x, spike.y, { count: 18, speed: 100, colour: ICE, size: 1.6 * view.scale, glow: 4 }, seconds),
  draw: (spike, seconds) => {
    const grown = Math.min(1, (seconds - spike.startedAt) / SETTING.growSeconds);
    const length = SETTING.size * view.scale * (0.25 + grown * 0.75), width = length * 0.22;
    const shiver = grown >= 1 ? 0 : grown > 0.75 ? Math.sin(seconds * 50) * 0.8 : 0;
    context.save();
    context.translate(spike.x + shiver, spike.y);
    context.beginPath();
    context.moveTo(-width, 0);
    context.lineTo(0, length);
    context.lineTo(width, 0);
    context.closePath();
    context.fillStyle = ICE;
    context.fill();
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.globalAlpha = 0.55;
    context.lineWidth = 0.8;
    context.stroke();
    context.globalAlpha = 1;
    context.strokeStyle = GLINT;
    context.beginPath();
    context.moveTo(-width * 0.3, length * 0.1);
    context.lineTo(-width * 0.05, length * 0.6);
    context.stroke();
    context.restore();
  },
};

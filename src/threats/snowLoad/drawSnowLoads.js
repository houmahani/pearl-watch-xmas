import { SNOW_LOAD } from "../../config/snowLoad.js";
import { PUPPET_PALETTE } from "../../config/elf.js";
import { context } from "../../draw/overlay.js";
import { view } from "../../world/view.js";
import { eveningLight } from "../../evening/eveningLight.js";
import { loadScreen, loadShare, snowLoads } from "./snowLoads.js";

const SNOW_WHITE = "#FBFCFF";
const NIGHT_GLOW = "rgba(220, 230, 255, 0.9)";
const TREMBLE_PIXELS = 1.6;
const puffs = [];

// Each snow load: a soft white mound on its branch, growing, then trembling as it gets too heavy; at night it glows a little.
export function drawSnowLoads(seconds) {
  const night = eveningLight.glow.value;
  for (const load of snowLoads) {
    const share = loadShare(load, seconds), screen = loadScreen(load);
    const heavy = Math.max(0, (share - SNOW_LOAD.trembleFrom) / (1 - SNOW_LOAD.trembleFrom));
    const shake = heavy * TREMBLE_PIXELS * Math.sin(seconds * 55);
    const width = SNOW_LOAD.width * view.scale * (0.35 + share * 0.65), height = width * (0.22 + share * 0.2);
    context.save();
    context.translate(screen.x + shake, screen.y + heavy * 3);
    context.rotate(heavy * 0.12 * Math.sin(seconds * 3));
    context.shadowColor = NIGHT_GLOW;
    context.shadowBlur = 8 + night * 14;
    context.fillStyle = SNOW_WHITE;
    context.beginPath();
    context.ellipse(0, -height * 0.5, width / 2, height, 0, Math.PI, Math.PI * 2);
    context.quadraticCurveTo(0, height * 0.15, -width / 2, -height * 0.5);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.globalAlpha = 0.5 + heavy * 0.5;
    context.lineWidth = 1 + heavy;
    context.stroke();
    context.restore();
  }
  drawPuffs(seconds);
}

// flakes thrown off a shaken load
export function puffSnow(x, y, seconds) {
  for (let flake = 0; flake < SNOW_LOAD.puffFlakes; flake++) {
    const angle = -Math.PI * Math.random(), speed = 50 + Math.random() * 110;
    puffs.push({ x, y, speedX: Math.cos(angle) * speed, speedY: Math.sin(angle) * speed, at: seconds, size: 1.5 + Math.random() * 2.5 });
  }
}

function drawPuffs(seconds) {
  context.save();
  context.fillStyle = SNOW_WHITE;
  for (let index = puffs.length - 1; index >= 0; index--) {
    const flake = puffs[index], age = seconds - flake.at;
    if (age > SNOW_LOAD.puffSeconds) { puffs.splice(index, 1); continue; }
    context.globalAlpha = 1 - age / SNOW_LOAD.puffSeconds;
    context.beginPath();
    context.arc(flake.x + flake.speedX * age, flake.y + flake.speedY * age + 120 * age * age, flake.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

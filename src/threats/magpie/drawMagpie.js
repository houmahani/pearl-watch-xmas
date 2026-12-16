import { MAGPIE } from "../../config/magpies.js";
import { PUPPET_PALETTE } from "../../config/elf.js";
import { context } from "../../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../../draw/ink.js";
import { magpies } from "./magpies.js";
import { drawAim, drawMisses, lightMagpieAtNight } from "./drawMagpieCues.js";
import { drawFirstMagpieHint } from "./firstMagpieHint.js";

const FLAP_RATE = 7;          // wingbeats per second (faster as it dives or flees)
const EYE_GLINT = "#FFD88E";  // the glint in its eye while it eyes its pearl
const bursts = [];
const TUMBLE_TURNS = 7;     // radians a second a magpie caught in the storm turns over            // feathers flying where a magpie was shooed

// The magpies: fine-line, a long tail, a white belly; a glint in the eye while it picks its pearl.
export function drawMagpies(seconds) {
  drawAim(seconds);
  for (const magpie of magpies) {
    const towards = magpie.stage === "flee" ? (magpie.side < 0 ? 1 : -1) : magpie.side;
    const hurry = magpie.stage === "dive" || magpie.stage === "flee" ? 1.8 : 1;
    const lift = magpie.stage === "dive" ? -0.4 : Math.sin(seconds * FLAP_RATE * hurry * Math.PI * 2 + magpie.side);
    context.save();
    lightMagpieAtNight(magpie);
    if (magpie.variant.faint && (magpie.stage === "arrive" || magpie.stage === "eye")) context.globalAlpha = magpie.variant.faint;   // half hidden in the dark, only the glint of its eye
    if (magpie.blownAt !== undefined) {   // tumbling in the wind
      context.translate(magpie.x, magpie.y);
      context.rotate((seconds - magpie.blownAt) * TUMBLE_TURNS * magpie.blownDirection);
      context.translate(-magpie.x, -magpie.y);
    }
    drawOneMagpie(magpie.x, magpie.y, towards, lift, magpie.stage === "eye", magpie.king ? MAGPIE.king.size : magpie.variant.size ?? 1);
    context.restore();
    if (magpie.carryingStar) drawStolenStar(magpie.x + towards * 18 * MAGPIE.king.size, magpie.y + 4, seconds);
  }
  drawFeathers(seconds);
  drawMisses();
  drawFirstMagpieHint(seconds);
}

export function drawOneMagpie(x, y, facing, lift, eyeing, sizeTimes) {
  context.save();
  context.translate(x, y);
  context.scale(MAGPIE.size * sizeTimes * facing, MAGPIE.size * sizeTimes);
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineCap = "round";
  drawWing(lift * 0.7, 0.75, 0.5);
  context.beginPath();
  context.ellipse(0, 0, 4.2, 2, -0.1, 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.ink;
  context.fill();
  context.beginPath();
  context.ellipse(-0.4, 0.7, 2.4, 1.1, -0.1, 0, Math.PI * 2);   // the white belly
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve({ x: 3.6, y: -0.8 }, { x: 4.8, y: -0.7 }, { x: 5.8, y: -0.3 }, 0.7);   // beak
  drawTaperedCurve({ x: -3.8, y: 0 }, { x: -7, y: 0.6 }, { x: -10.5, y: 1.8 }, 1.1);     // the long tail
  if (eyeing) { context.fillStyle = EYE_GLINT; context.beginPath(); context.arc(2.8, -0.8, 0.55, 0, Math.PI * 2); context.fill(); }
  else drawDot({ x: 2.8, y: -0.8 }, 0.3);
  drawWing(lift, 1, 1);
  context.restore();
}

function drawWing(lift, length, alpha) {
  context.globalAlpha = alpha;
  const shoulder = { x: 0.5, y: -1.2 };
  const tip = { x: shoulder.x - 3.5 * length, y: shoulder.y - 7 * length * lift };
  drawTaperedCurve(shoulder, { x: shoulder.x - 0.6, y: shoulder.y - 3.5 * length * lift - 1.2 }, tip, 1.1);
  context.globalAlpha = 1;
}

const STAR_LIGHT = "#FFF4D6";
// the star in the king's beak, five points, glowing
function drawStolenStar(x, y, seconds) {
  const outer = 9, inner = 4;
  context.save();
  context.translate(x, y);
  context.rotate(Math.sin(seconds * 6) * 0.2);
  context.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / 5, radius = point % 2 ? inner : outer;
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  context.closePath();
  context.fillStyle = STAR_LIGHT;
  context.shadowColor = STAR_LIGHT;
  context.shadowBlur = 14;
  context.fill();
  context.restore();
}

// a puff of feathers where it was shooed (into: a list of its own, for a drawing outside the scene)
export function burstFeathers(x, y, seconds, into = bursts) {
  for (let feather = 0; feather < MAGPIE.feathers; feather++) {
    const angle = Math.random() * Math.PI * 2, speed = 60 + Math.random() * 90;
    into.push({ x, y, speedX: Math.cos(angle) * speed, speedY: Math.sin(angle) * speed - 40, at: seconds, spin: Math.random() * 6 });
  }
}

export function drawFeathers(seconds, from = bursts) {
  for (let index = from.length - 1; index >= 0; index--) {
    const feather = from[index], age = seconds - feather.at;
    if (age > MAGPIE.featherSeconds) { from.splice(index, 1); continue; }
    const x = feather.x + feather.speedX * age, y = feather.y + feather.speedY * age + 60 * age * age;
    context.save();
    context.globalAlpha = 1 - age / MAGPIE.featherSeconds;
    context.translate(x, y);
    context.rotate(feather.spin + age * 4);
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(-4, 0);
    context.quadraticCurveTo(0, -2, 4, 0);
    context.stroke();
    context.restore();
  }
}

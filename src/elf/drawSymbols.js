import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

export const inkLine = (width) => { context.lineWidth = ELF.lineWidth * width; context.strokeStyle = PUPPET_PALETTE.ink; };
export function paperShape(drawPath) {
  context.beginPath();
  drawPath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  inkLine(0.8);
  context.stroke();
}

// a "?" above the head
export function drawQuestion(headCentre, amount) {
  const top = { x: headCentre.x + 3, y: headCentre.y - 17 };
  context.globalAlpha = amount;
  inkLine(1);
  context.beginPath();
  context.arc(top.x, top.y, 1.8, Math.PI * 1.1, Math.PI * 2.4);
  context.stroke();
  drawTaperedCurve({ x: top.x + 1.2, y: top.y + 1.3 }, { x: top.x, y: top.y + 2 }, { x: top.x, y: top.y + 3.4 }, 0.9);
  drawDot({ x: top.x, y: top.y + 5 }, 0.5);
  context.globalAlpha = 1;
}

// little circles rising to a thought cloud
export function drawThought(headCentre, amount, seconds) {
  context.globalAlpha = amount;
  const shown = 1 + (Math.floor(seconds * 2) % 4);
  [0.5, 0.8, 1.1].slice(0, shown).forEach((radius, index) => paperShape(() => context.arc(headCentre.x + 6 + index * 2.5, headCentre.y - 9 - index * 3, radius, 0, Math.PI * 2)));
  if (shown === 4) paperShape(() => {
    context.ellipse(headCentre.x + 15, headCentre.y - 21, 5, 3, 0, 0, Math.PI * 2);
  });
  context.globalAlpha = 1;
}

// a teardrop rolling down from the eye
export function drawTear(eye, seconds) {
  const fall = (seconds * 0.9) % 1;
  const drop = { x: eye.x + 0.6, y: eye.y + 1.5 + fall * 7 };
  context.globalAlpha = 1 - fall * 0.8;
  paperShape(() => {
    context.moveTo(drop.x, drop.y - 1.6);
    context.quadraticCurveTo(drop.x + 1, drop.y, drop.x, drop.y + 0.8);
    context.quadraticCurveTo(drop.x - 1, drop.y, drop.x, drop.y - 1.6);
  });
  context.globalAlpha = 1;
}

// a heart floating away from the mouth (progress 0 → 1)
export function drawHeart(mouth, progress) {
  const centre = { x: mouth.x + 3 + progress * 14, y: mouth.y - 2 - progress * 9 };
  const size = 1.2 + progress * 1.2;
  context.globalAlpha = Math.min(1, (1 - progress) * 3);
  context.beginPath();
  context.moveTo(centre.x, centre.y + size);
  context.bezierCurveTo(centre.x - size * 1.6, centre.y - size * 0.2, centre.x - size * 0.7, centre.y - size * 1.4, centre.x, centre.y - size * 0.5);
  context.bezierCurveTo(centre.x + size * 0.7, centre.y - size * 1.4, centre.x + size * 1.6, centre.y - size * 0.2, centre.x, centre.y + size);
  context.fillStyle = PUPPET_PALETTE.blush;
  context.fill();
  inkLine(0.7);
  context.stroke();
  context.globalAlpha = 1;
}

// short shaky lines on both sides of the body
export function drawShiver(hip, seconds) {
  const shake = Math.sin(seconds * 40) * 0.5;
  for (const side of [-1, 1]) {
    for (let lineIndex = 0; lineIndex < 2; lineIndex++) {
      const x = hip.x + side * (8 + lineIndex * 2) + shake;
      drawTaperedCurve({ x, y: hip.y - 12 + lineIndex * 2 }, { x: x + side * 0.8, y: hip.y - 9 + lineIndex * 2 }, { x, y: hip.y - 6 + lineIndex * 2 }, 0.6);
    }
  }
}

// puffs of dust kicked up behind the feet
export function drawDust(seconds) {
  for (let puffIndex = 0; puffIndex < 3; puffIndex++) {
    const age = (seconds * 2 + puffIndex / 3) % 1;
    context.globalAlpha = (1 - age) * 0.8;
    paperShape(() => context.arc(-5 - age * 9, -1 - age * 3, 0.8 + age * 1.6, 0, Math.PI * 2));
  }
  context.globalAlpha = 1;
}

// little clouds drifting across the sky above a lying elf (drawn upright, whatever way the elf lies)
export function drawClouds(headCentre, seconds) {
  for (const [index, size] of [0.9, 0.6].entries()) {
    const drift = ((seconds * 1.5 + index * 17) % 40) - 20;
    context.save();
    context.translate(headCentre.x + 18 + index * 7, headCentre.y + drift);
    context.rotate(Math.PI / 2);
    context.globalAlpha = Math.min(1, (20 - Math.abs(drift)) / 6);
    paperShape(() => {
      context.moveTo(-6 * size, 0);
      context.arc(-3.5 * size, -0.5 * size, 2.5 * size, Math.PI, Math.PI * 1.8);
      context.arc(0, -1.8 * size, 3.2 * size, Math.PI * 1.15, Math.PI * 1.9);
      context.arc(3.8 * size, -0.4 * size, 2.3 * size, Math.PI * 1.25, 0);
      context.closePath();
    });
    context.restore();
  }
}

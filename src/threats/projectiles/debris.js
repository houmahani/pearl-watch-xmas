import { PROJECTILES } from "../../config/projectiles.js";
import { context } from "../../draw/overlay.js";

// Bits flying from a burst or an impact: snow, sparks, ice. Each falls, fades, and may glow.
const bits = [];

export function scatterBits(x, y, { count, speed, colour, size, glow = 0, upward = 0.5, life = PROJECTILES.debrisSeconds, gravity = PROJECTILES.gravity }, seconds) {
  for (let bit = 0; bit < count; bit++) {
    const angle = Math.random() * Math.PI * 2, pace = speed * (0.4 + Math.random() * 0.6);
    bits.push({ x, y, speedX: Math.cos(angle) * pace, speedY: Math.sin(angle) * pace - speed * upward, at: seconds, life: life * (0.7 + Math.random() * 0.6), colour, size: size * (0.5 + Math.random() * 0.8), glow, gravity });
  }
}

export function drawBits(seconds) {
  context.save();
  for (let index = bits.length - 1; index >= 0; index--) {
    const bit = bits[index], age = seconds - bit.at;
    if (age > bit.life) { bits.splice(index, 1); continue; }
    context.globalAlpha = 1 - age / bit.life;
    context.fillStyle = bit.colour;
    context.shadowColor = bit.colour;
    context.shadowBlur = bit.glow;
    context.beginPath();
    context.arc(bit.x + bit.speedX * age, bit.y + bit.speedY * age + bit.gravity * age * age / 2, bit.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

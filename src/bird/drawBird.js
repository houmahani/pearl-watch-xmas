import { BIRD } from "../config/bird.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";
import { flight } from "./bird.js";

const WING_SPAN = 6.5;           // bird units, shoulder to wing tip
const FAR_WING_ALPHA = 0.55;

const FOLLOWER_SIZE = 0.85;     // the birds behind the leader a little smaller

// The birds in flight: small fine-line birds, beak forward, a forked tail, wings beating or held in a glide (beating hard when shooed).
export function drawBirds(seconds) {
  if (!flight.flying) return;
  const fleeing = flight.fledAt !== null;
  flight.birds.forEach((bird, index) => {
    const flying = seconds - flight.startedAt + bird.phase;
    const gliding = !fleeing && (flying % BIRD.glideEvery) / BIRD.glideEvery < BIRD.glideShare;
    const lift = gliding ? 0.25 : Math.sin(flying * BIRD.flapRate * (fleeing ? BIRD.fleeFlap : 1) * Math.PI * 2);
    drawBird(bird, lift, BIRD.size * (index ? FOLLOWER_SIZE : 1));
  });
}

export function drawBird(bird, lift, size, direction = flight.direction, ink = PUPPET_PALETTE.ink) {
  context.save();
  context.translate(bird.x, bird.y);
  context.scale(size * direction, size);
  context.strokeStyle = ink;
  context.lineCap = "round";
  context.globalAlpha = FAR_WING_ALPHA;
  drawWing(lift * 0.8 + 0.15, 0.8);
  context.globalAlpha = 1;
  drawBody();
  drawWing(lift, 1);
  context.restore();
}

function drawBody() {
  context.beginPath();
  context.moveTo(3.8, -0.3);
  context.quadraticCurveTo(0, -2.2, -4, -0.2);
  context.quadraticCurveTo(0, 1.8, 3.8, -0.3);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve({ x: -4, y: -0.2 }, { x: 0, y: -2.2 }, { x: 3.8, y: -0.3 }, 0.8);
  drawTaperedCurve({ x: -4, y: -0.2 }, { x: 0, y: 1.8 }, { x: 3.8, y: -0.3 }, 0.8);
  drawTaperedCurve({ x: 3.7, y: -0.5 }, { x: 4.6, y: -0.3 }, { x: 5.4, y: 0 }, 0.6);   // beak
  drawDot({ x: 2.5, y: -0.7 }, 0.3);
  drawTaperedCurve({ x: -4, y: -0.2 }, { x: -5.5, y: -0.9 }, { x: -7, y: -1.9 }, 0.6);   // forked tail
  drawTaperedCurve({ x: -4, y: -0.1 }, { x: -5.5, y: 0.2 }, { x: -7, y: 0.6 }, 0.6);
}

function drawWing(lift, length) {
  const shoulder = { x: 0.6, y: -0.9 };
  const tip = { x: shoulder.x - 3 * length, y: shoulder.y - WING_SPAN * length * lift };
  const bend = { x: shoulder.x - 0.4, y: shoulder.y - WING_SPAN * 0.5 * length * lift - 1.2 };
  drawTaperedCurve(shoulder, bend, tip, 0.9);
  drawTaperedCurve({ x: shoulder.x - 1.6, y: shoulder.y + 0.2 }, { x: (bend.x + tip.x) / 2, y: (bend.y + tip.y) / 2 + 0.8 }, tip, 0.5);
}

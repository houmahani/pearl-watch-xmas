import { WISH } from "../config/wish.js";
import { GRID } from "../config/grid.js";
import { context } from "../draw/overlay.js";
import { cellToScreen } from "../world/screenMapping.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { evening } from "../evening/eveningClock.js";
import { playSound } from "../sound/sounds.js";

const BUBBLE = WISH.bubble;
// the bubble round the tree: until when it holds, and the ripples where things bounced off
export const bubble = { until: -Infinity, ripples: [] };

export const isShielded = (seconds) => seconds < bubble.until;
export function raiseBubble(seconds) { bubble.until = seconds + BUBBLE.seconds; bubble.ripples = []; playSound("wish"); }
export function bounceOffBubble(x, y, seconds) { bubble.ripples.push({ x, y, at: seconds }); playSound("pop"); }
export const resetBubble = () => { bubble.until = -Infinity; bubble.ripples = []; };

// the bubble on screen: an upright ellipse round the tree, resting on the snow, above the tip
function bubbleShape() {
  const tree = treeGeometry();
  const tip = cellToScreen(tree.topTip.x, tree.topTip.y), foot = cellToScreen(tree.centreX, GRID.height);
  const side = cellToScreen(tree.centreX + tree.width / 2, GRID.height);
  const radiusY = (foot.y - tip.y) / 2 + BUBBLE.marginPixels;
  return { x: foot.x, y: foot.y - radiusY + BUBBLE.sinkPixels, radiusX: (side.x - foot.x) * BUBBLE.widthShare + BUBBLE.marginPixels, radiusY };   // resting on the snow
}

// A soap bubble: a thin rainbow skin turning slowly, a soft sheen, a highlight; it flickers as it runs out.
export function drawBubble(seconds) {
  const left = bubble.until - seconds;
  if (left <= 0) return;
  const shape = bubbleShape();
  const flicker = left < BUBBLE.fadeSeconds ? (left / BUBBLE.fadeSeconds) * (0.6 + 0.4 * Math.sin(seconds * 30)) : 1;
  const night = evening.progress;
  context.save();
  context.globalAlpha = Math.min(1, (BUBBLE.seconds - left) * 3) * flicker;   // blows up in a third of a second
  const sheen = context.createRadialGradient(shape.x, shape.y, 0, shape.x, shape.y, shape.radiusY);
  sheen.addColorStop(0.75, "rgba(220, 230, 255, 0)");
  sheen.addColorStop(1, `rgba(220, 230, 255, ${0.12 + night * 0.12})`);
  context.fillStyle = sheen;
  context.beginPath();
  context.ellipse(shape.x, shape.y, shape.radiusX, shape.radiusY, 0, 0, Math.PI * 2);
  context.fill();
  const skin = context.createConicGradient(seconds * 0.6, shape.x, shape.y);
  ["#B4A2FF", "#8FE0F2", "#FFE2A6", "#D3A4F6", "#B4A2FF"].forEach((colour, index, all) => skin.addColorStop(index / (all.length - 1), colour));
  context.strokeStyle = skin;
  context.lineWidth = 2.5;
  context.shadowColor = "rgba(180, 200, 255, 0.8)";
  context.shadowBlur = 12 + night * 14;
  context.stroke();
  context.strokeStyle = "rgba(255, 255, 255, 0.7)";   // the highlight, top left
  context.lineWidth = 4;
  context.lineCap = "round";
  context.beginPath();
  context.ellipse(shape.x, shape.y, shape.radiusX * 0.9, shape.radiusY * 0.93, 0, Math.PI * 1.08, Math.PI * 1.3);
  context.stroke();
  drawRipples(seconds);
  context.restore();
}

function drawRipples(seconds) {
  bubble.ripples = bubble.ripples.filter((ripple) => seconds - ripple.at < BUBBLE.rippleSeconds);
  context.shadowBlur = 0;
  for (const ripple of bubble.ripples) {
    const share = (seconds - ripple.at) / BUBBLE.rippleSeconds;
    context.strokeStyle = `rgba(255, 255, 255, ${(1 - share) * 0.8})`;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(ripple.x, ripple.y, 10 + share * 60, 0, Math.PI * 2);
    context.stroke();
  }
}
if (import.meta.env.DEV) window.bubble = { bubble, raiseBubble };   // debug: the wish bubble

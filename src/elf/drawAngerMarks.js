import { context } from "../draw/overlay.js";
import { drawDot, drawStar, drawTaperedCurve } from "../draw/ink.js";
import { inkLine, paperShape } from "./drawSymbols.js";

const GRAWLIX_SPIKES = 14;

// a spiky comic bubble full of cross symbols: # @ ! ★
export function drawGrawlix(headCentre, amount, seconds) {
  const centre = { x: headCentre.x + 13, y: headCentre.y - 13 };
  const jolt = Math.sin(seconds * 20) * 0.3;
  context.globalAlpha = amount;
  paperShape(() => {
    for (let spikeIndex = 0; spikeIndex <= GRAWLIX_SPIKES * 2; spikeIndex++) {
      const angle = (spikeIndex / (GRAWLIX_SPIKES * 2)) * Math.PI * 2;
      const outward = spikeIndex % 2 === 0 ? 1 : 0.72;
      context.lineTo(centre.x + Math.cos(angle) * 9 * outward, centre.y + Math.sin(angle) * 6 * outward + jolt);
    }
  });
  drawHash({ x: centre.x - 4.5, y: centre.y });
  drawAt({ x: centre.x - 1.4, y: centre.y });
  drawTaperedCurve({ x: centre.x + 1.6, y: centre.y - 2 }, { x: centre.x + 1.6, y: centre.y - 0.6 }, { x: centre.x + 1.6, y: centre.y + 0.8 }, 1.1);
  drawDot({ x: centre.x + 1.6, y: centre.y + 2 }, 0.45);
  drawStar({ x: centre.x + 4.6, y: centre.y }, 1.5);
  context.globalAlpha = 1;
}

function drawHash(centre) {
  inkLine(0.7);
  context.beginPath();
  for (const offset of [-0.6, 0.6]) {
    context.moveTo(centre.x + offset + 0.3, centre.y - 1.6); context.lineTo(centre.x + offset - 0.3, centre.y + 1.6);
    context.moveTo(centre.x - 1.5, centre.y + offset); context.lineTo(centre.x + 1.5, centre.y + offset);
  }
  context.stroke();
}
function drawAt(centre) {
  inkLine(0.7);
  context.beginPath();
  context.arc(centre.x, centre.y, 0.6, 0, Math.PI * 2);
  context.moveTo(centre.x + 0.6, centre.y + 0.6);
  context.arc(centre.x, centre.y, 1.5, 0.4, Math.PI * 1.9);
  context.stroke();
}

// little puffs of steam rising from both sides of the head
export function drawSteam(headCentre, seconds) {
  for (const side of [-1, 1]) {
    for (let puffIndex = 0; puffIndex < 2; puffIndex++) {
      const age = (seconds * 1.6 + puffIndex * 0.5 + (side > 0 ? 0.25 : 0)) % 1;
      context.globalAlpha = 1 - age;
      paperShape(() => context.arc(headCentre.x + side * (8 + age * 3), headCentre.y - 3 - age * 7, 0.7 + age * 1.3, 0, Math.PI * 2));
    }
  }
  context.globalAlpha = 1;
}

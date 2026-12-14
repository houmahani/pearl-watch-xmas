import { BONDING } from "../config/bonding.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { GRID } from "../config/grid.js";
import { context } from "../draw/overlay.js";
import { cellToScreen } from "../world/screenMapping.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { crew } from "../crew/crew.js";
import { pointer } from "../input/drag.js";
import { thankElf } from "../visitor/thank.js";
import { marvel } from "../wonder/marvel.js";
import { say } from "../speech/speech.js";
import { playSound } from "../sound/sounds.js";
import { nearestElf } from "./nearestElf.js";

const COCOA = BONDING.cocoa;
// the mug: waiting in the snow, held by the visitor's hand, or given
export const cocoa = { state: "none", since: 0 };
const mugSpot = () => ({ x: cellToScreen(treeGeometry().centreX + COCOA.basketSide * treeGeometry().width, GRID.height).x, y: cellToScreen(0, GRID.height).y - 8 });

export function offerCocoa(seconds) {
  Object.assign(cocoa, { state: "waiting", since: seconds });
  const nearest = crew.filter((elf) => !elf.helper).sort((one, other) => Math.abs(one.x - mugSpot().x) - Math.abs(other.x - mugSpot().x))[0];
  say(nearest, "Cocoa! Bring one to someone?", 4);
}
export function stepCocoa(seconds) {
  if (cocoa.state === "waiting" && seconds - cocoa.since > COCOA.waitSeconds) cocoa.state = "none";
}

// a tap on the mug takes it; with the mug in hand, a tap on an elf gives it
export function cocoaAt(x, y) {
  if (cocoa.state === "waiting" && Math.hypot(mugSpot().x - x, mugSpot().y - y) < COCOA.tapRadius) return { kind: "cocoa" };
  if (cocoa.state !== "held") return null;
  const elf = nearestElf(crew.filter((candidate) => !candidate.helper), x, y, COCOA.giveRadius);
  return elf ? { kind: "giveCocoa", elf } : null;
}
export function answerCocoa(found, seconds) {
  if (found.kind === "cocoa") { cocoa.state = "held"; playSound("pearlLands"); return; }
  found.elf.cocoa = true;   // warm at midnight, whatever the light
  cocoa.state = "none";
  thankElf(found.elf, seconds);
  marvel(found.elf, seconds, { pose: "blowKiss", duration: 2.6, facingUs: true });
  playSound("chime", 4);
  say(found.elf, "Mmm… warm all night!");
}

// a little mug with its steam, in the snow or following the hand
export function drawCocoa(seconds) {
  if (cocoa.state === "none" || (cocoa.state === "held" && !pointer.screen)) return;
  const at = cocoa.state === "held" ? { x: pointer.screen.x + 14, y: pointer.screen.y + 18 } : mugSpot();
  context.save();
  context.translate(at.x, at.y);
  context.scale(COCOA.size, COCOA.size);
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.fillStyle = "#FFF6EA";
  context.lineWidth = 1.4;
  context.lineCap = "round";
  context.beginPath();
  context.roundRect(-7, -12, 14, 12, 2);
  context.fill();
  context.stroke();
  context.beginPath();
  context.arc(8, -6, 3.5, -Math.PI / 2, Math.PI / 2);
  context.stroke();
  for (let curl = 0; curl < 2; curl++) {   // steam rising
    context.beginPath();
    const sway = Math.sin(seconds * 2 + curl * 2) * 2;
    context.moveTo(-3 + curl * 5, -15);
    context.bezierCurveTo(-6 + curl * 5 + sway, -20, 0 + curl * 5 - sway, -24, -3 + curl * 5, -29);
    context.globalAlpha = 0.5;
    context.stroke();
  }
  context.restore();
}
if (import.meta.env.DEV) window.cocoa = { cocoa, mugSpot };   // debug: the mug

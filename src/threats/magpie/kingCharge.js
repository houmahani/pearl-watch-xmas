import { MAGPIE } from "../../config/magpies.js";
import { REBUILD_LINES } from "../../data/rebuildLines.js";
import { treeGeometry } from "../../tree/treeGeometry.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { coreElves } from "../../warmth/warmth.js";
import { marvel } from "../../wonder/marvel.js";
import { say } from "../../speech/speech.js";
import { jolt } from "../../helpers/jolt.js";
import { playSound } from "../../sound/sounds.js";

const KING = MAGPIE.king;
const BRACE_STAGGER_SECONDS = 0.3;   // the elves brace one after the other, not all on the same frame
const OFF_SCREEN_PIXELS = 400;        // how far past the screen's edge it flies out
const dread = document.getElementById("dread");

// The king's own flight, so the burst reads as its doing: it waits off to one side, pulls back while everyone braces, charges straight into the tree's heart and out the far side.
export const kingTarget = () => ({ pearl: null, cell: { x: treeGeometry().centreX, y: treeGeometry().centreY } });
export const kingStageSeconds = (stage) => ({ eye: KING.windupSeconds, dive: KING.chargeSeconds, flee: KING.throughSeconds })[stage];

const heart = () => { const cell = treeGeometry(); return cellToScreen(cell.centreX, cell.centreY); };
const lookout = (magpie) => ({ x: heart().x + magpie.side * innerWidth * KING.lookoutShare, y: heart().y - innerHeight * KING.riseShare });
const along = (from, to, share) => ({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share });
const away = (magpie) => { const look = lookout(magpie), centre = heart(), length = Math.hypot(look.x - centre.x, look.y - centre.y) || 1; return { x: (look.x - centre.x) / length, y: (look.y - centre.y) / length }; };

export function moveKing(magpie, share, seconds) {
  const look = lookout(magpie), back = away(magpie);
  if (magpie.stage === "arrive") Object.assign(magpie, along(magpie.from, look, 1 - (1 - share) ** 2));
  if (magpie.stage === "eye") {   // pulling back, trembling with the effort
    const pulled = KING.windupPixels * (1 - (1 - share) ** 3);
    const shake = KING.tremblePixels * share;
    Object.assign(magpie, { x: look.x + back.x * pulled + Math.sin(seconds * 47) * shake, y: look.y + back.y * pulled + Math.cos(seconds * 53) * shake });
  }
  if (magpie.stage === "dive") Object.assign(magpie, along(magpie.from, heart(), share ** 3));   // faster and faster, in a straight line
  if (magpie.stage === "flee") {   // on through the tree and out the far side
    const exit = { x: heart().x - back.x * (innerWidth + OFF_SCREEN_PIXELS), y: heart().y - back.y * (innerWidth + OFF_SCREEN_PIXELS) };
    Object.assign(magpie, along(magpie.from, exit, 1 - (1 - share) ** 2));
  }
}

// it comes: one elf cries out, and everyone on the ground stares up at it, frightened, until it winds up
export function announceKing(magpie, seconds) {
  const onTheGround = coreElves().filter((elf) => !elf.ill && elf.climb === 0);
  onTheGround.forEach((elf) => marvel(elf, seconds, { pose: "fright", duration: MAGPIE.arriveSeconds, delay: Math.random() * BRACE_STAGGER_SECONDS, lookX: magpie.x }));
  const crier = onTheGround[Math.floor(Math.random() * onTheGround.length)];
  if (crier) say(crier, REBUILD_LINES.kingComing[Math.floor(Math.random() * REBUILD_LINES.kingComing.length)], KING.announceSeconds, { urgent: true });
}

// it pulls back: the night closes in round the edges, the elves on the ground clamp their hats on, one says it
export function windUp(magpie, seconds) {
  dread.classList.add("on");
  const onTheGround = coreElves().filter((elf) => !elf.ill && elf.climb === 0);
  const braceSeconds = KING.windupSeconds + KING.chargeSeconds;
  onTheGround.forEach((elf) => marvel(elf, seconds, { pose: "brace", duration: braceSeconds, delay: Math.random() * BRACE_STAGGER_SECONDS, lookX: magpie.x }));
  const speaker = onTheGround[Math.floor(Math.random() * onTheGround.length)];
  if (speaker) say(speaker, REBUILD_LINES.brace[Math.floor(Math.random() * REBUILD_LINES.brace.length)], braceSeconds, { urgent: true });
  playSound("magpieCall");
}

// the impact: the page jolts and the night lets go; the burst itself starts where it hit (magpies.js)
export function feelImpact() {
  dread.classList.remove("on");
  jolt(KING.joltSeconds);
}

import { inGrains } from "../config/grid.js";
import { inPixels } from "../world/view.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { SETTINGS } from "../config/settings.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { lastSuccessfulRead, sensingIsLive } from "./senseSand.js";
import { crew } from "./crew.js";
import { workload } from "./workload.js";
import { WORKING_TASKS } from "./shareWork.js";
import { DONE_THRESHOLD, elfScale, walkTowards, LADDER_TOP_GAP } from "./updateElf.js";
import { placeStar } from "../star/star.js";

// how each personality celebrates the last grain
export const BRAVO_POSES = { eager: "cheer", clumsy: "clap", sleepy: "slowClap", perfectionist: "stare" };
export const FINALE = { minimumDamage: inGrains(200), climbBoost: 2, placeTime: 0.6, twinkleTime: 1.3, cheerTime: 1.6 };
export const finale = { star: false, episodePeak: 0, elf: null, twinkleStart: -Infinity, cheerUntil: 0, quietSince: null };
export const FINALE_QUIET = 0.8;   // seconds the work must stay done (readings can flicker)
export const topTipCell = treeGeometry().topTip;

export function checkForFinale(seconds) {
  if (finale.elf) return;
  if (!sensingIsLive() && lastSuccessfulRead > -Infinity) return;   // readings flickering: wait for a live one
  const work = workload();
  if (work > DONE_THRESHOLD) { finale.episodePeak = Math.max(finale.episodePeak, work); finale.quietSince = null; return; }
  if (finale.episodePeak < FINALE.minimumDamage) { finale.episodePeak = 0; return; }
  finale.quietSince ??= seconds;
  if (seconds - finale.quietSince < FINALE_QUIET) return;
  if (crew.some((elf) => WORKING_TASKS.has(elf.task))) return;   // someone is still tidying up the last grains
  // the work is done after a real repair: the nearest free core elf takes the last grain up
  const tipScreen = cellToScreen(topTipCell.x, topTipCell.y);
  const candidates = crew.filter((elf) => !elf.helper && elf.task === "rest" && seconds >= elf.frozenUntil);
  if (!candidates.length) return;
  candidates.sort((first, second) => Math.abs(first.x - tipScreen.x) - Math.abs(second.x - tipScreen.x));
  finale.elf = candidates[0];
  finale.episodePeak = 0;
  finale.quietSince = null;
  finale.elf.task = "finaleWalk";
  finale.elf.carrying = 1;
}

export function updateFinaleElf(elf, deltaSeconds, seconds) {
  const tipScreen = cellToScreen(topTipCell.x, topTipCell.y);
  elf.hole = { x: topTipCell.x, y: topTipCell.y };
  if (elf.task === "finaleWalk") {
    if (walkTowards(elf, tipScreen.x - 4, deltaSeconds)) { elf.task = "finaleClimb"; elf.climb = 0; elf.onLadder = true; }
  } else if (elf.task === "finaleClimb") {
    const ladderTop = Math.max(0, groundScreenY() - tipScreen.y - inPixels(LADDER_TOP_GAP)) / elfScale(elf);
    elf.climb = Math.min(ladderTop, elf.climb + inPixels(SETTINGS.climbSpeed) * FINALE.climbBoost * deltaSeconds / elfScale(elf));
    if (elf.climb >= ladderTop) { elf.task = "finalePlace"; elf.timer = FINALE.placeTime; }
  } else if (elf.task === "finalePlace") {
    elf.timer -= deltaSeconds;
    if (elf.timer <= 0) {
      elf.carrying = 0;
      finale.twinkleStart = seconds;
      finale.cheerUntil = seconds + FINALE.cheerTime;
      if (finale.star) { finale.star = false; placeStar(seconds); }
      elf.task = "climbDown";
      finale.elf = null;
    }
  }
}

// the tree twinkles once: fine lines burst from the tip and fade
export function drawTwinkle(seconds) {
  const elapsed = seconds - finale.twinkleStart;
  if (elapsed < 0 || elapsed > FINALE.twinkleTime) return;
  const progress = elapsed / FINALE.twinkleTime;
  const tip = cellToScreen(topTipCell.x, topTipCell.y);
  const RAYS = 12;
  context.save();
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineCap = "round";
  context.globalAlpha = 1 - progress;
  for (let rayIndex = 0; rayIndex < RAYS; rayIndex++) {
    const angle = rayIndex / RAYS * Math.PI * 2;
    const long = rayIndex % 2 === 0 ? 1 : 0.55;
    const inner = 8 + progress * 30 * long, outer = 14 + progress * 60 * long;
    context.lineWidth = 1.4 * (1 - progress) + 0.4;
    context.beginPath();
    context.moveTo(tip.x + Math.cos(angle) * inner, tip.y + Math.sin(angle) * inner);
    context.lineTo(tip.x + Math.cos(angle) * outer, tip.y + Math.sin(angle) * outer);
    context.stroke();
  }
  context.restore();
}

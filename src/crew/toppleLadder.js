import { LADDER_FALL } from "../config/ladderFall.js";
import { ELF, POSE_TIMES, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawLadder } from "../elf/drawProps.js";
import { groundScreenY } from "../world/screenMapping.js";
import { crew } from "./crew.js";
import { holderOf } from "./holdLadder.js";
import { elfScale } from "./updateElf.js";
import { gust, isBlowing } from "../weather/gust.js";
import { triggerGasp } from "./gasp.js";
import { showTip } from "../game/tip.js";
import { playSound } from "../sound/sounds.js";

const REPAIR_CLIMBS = new Set(["climbUp", "paint", "waitSand"]);
const PEARL_CLIMBS = new Set(["pearlClimb", "pearlWait", "pearlHang"]);
const fallingLadders = [];
const state = { gustTried: -Infinity, told: false };

const isUpALadder = (elf) => elf.climb >= LADDER_FALL.minClimb && (REPAIR_CLIMBS.has(elf.task) || (PEARL_CLIMBS.has(elf.task) && elf.onLadder));

// Its ladder goes over: the elf drops to the snow and trips, a pearl it carried falls; a repair goes back to the ground and on.
export function toppleLadder(elf, seconds, direction) {
  if (!isUpALadder(elf) || holderOf(elf)) return false;
  fallingLadders.push({ x: elf.x, height: elf.climb + ELF.bodyHeight * 2, scale: elfScale(elf), direction, start: seconds });
  if (elf.pearl && elf.pearl.carrier !== elf) { elf.pearl = null; Object.assign(elf, { task: "rest", awaitingPearl: false }); }   // up there waiting for it: the friend bringing it hangs it instead
  else if (elf.pearl) {
    Object.assign(elf.pearl, { state: "falling", carrier: null, x: elf.x, y: groundScreenY() - elf.climb * elfScale(elf), speedX: direction * 60, speedY: -80 });
    elf.pearl = null;
    Object.assign(elf, { task: "rest", carrying: 0 });
  } else elf.task = "climbDown";
  Object.assign(elf, { climb: 0, onLadder: false, tripStart: seconds, tripUntil: seconds + POSE_TIMES.tripSeconds, frozenUntil: seconds + POSE_TIMES.tripSeconds });
  triggerGasp(seconds);
  playSound("grains", 2);
  if (!state.told) { state.told = true; showTip("A ladder fell! A ladder held by another elf stands firm."); }
  return true;
}

// A diving magpie close to an elf up a ladder knocks it down.
export function knockLaddersNear(x, y, seconds) {
  for (const elf of crew) if (Math.abs(elf.x - x) < LADDER_FALL.magpieReach) toppleLadder(elf, seconds, Math.sign(elf.x - x) || 1);
}

// Each gust tries every unheld ladder once.
export function stepToppling(seconds) {
  if (!isBlowing(seconds) || state.gustTried === gust.startedAt) return;
  state.gustTried = gust.startedAt;
  const chance = gust.storm ? LADDER_FALL.stormChance : LADDER_FALL.gustChance;
  for (const elf of [...crew]) if (Math.random() < chance) toppleLadder(elf, seconds, gust.direction);
}

// The fallen ladders: they swing down to the snow, lie there a moment and fade.
export function drawFallingLadders(seconds) {
  const ground = groundScreenY();
  for (let index = fallingLadders.length - 1; index >= 0; index--) {
    const ladder = fallingLadders[index], since = seconds - ladder.start;
    if (since > LADDER_FALL.fallSeconds + LADDER_FALL.lingerSeconds) { fallingLadders.splice(index, 1); continue; }
    const share = Math.min(1, since / LADDER_FALL.fallSeconds);
    context.save();
    context.globalAlpha = 1 - Math.max(0, since - LADDER_FALL.fallSeconds) / LADDER_FALL.lingerSeconds;
    context.translate(ladder.x, ground);
    context.rotate(ladder.direction * share * share * Math.PI / 2);
    context.scale(ladder.scale, ladder.scale);
    context.strokeStyle = PUPPET_PALETTE.ink;
    context.lineCap = "round";
    drawLadder(ladder.height);
    context.restore();
  }
}
export const resetToppling = () => { fallingLadders.length = 0; };

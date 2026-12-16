import { TEAMWORK } from "../config/teamwork.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";
import { ladders } from "./ladders.js";

// standing still on the snow, and free to shuffle a step (not holding a ladder or a friend)
const SHUFFLES = new Set(["sentry", "guard", "defend", "waitSand", "waitLadder", "rest"]);
const canShuffle = (elf) => !elf.helper && elf.climb <= 0 && !elf.onLadder && SHUFFLES.has(elf.task);
const isHome = (elf) => elf.task === "rest" && Math.abs(elf.x - elf.home) < 2;
const STILL_PIXELS = 0.3;   // moved less than this since last frame: standing still
const isStanding = (elf) => elf.climb <= 0 && !elf.onLadder && !elf.onTower && Math.abs(elf.x - (elf.lastX ?? elf.x)) < STILL_PIXELS;   // a walker just passes by

// Two elves never stand on the same spot, nor crowd the foot of a ladder in use: one standing still too close to another standing still steps aside, a little each frame.
// A walker passing by is let through (shoving a resting elf as it passed moved its home and they bumped into each other again and again).
export function keepApart(deltaSeconds) {
  for (const elf of crew) {
    if (!canShuffle(elf)) continue;
    for (const other of crew) if (other !== elf && isStanding(other)) stepAwayFrom(elf, other.x, TEAMWORK.personalSpace, elf.index < other.index ? -1 : 1, deltaSeconds);
    for (const ladder of ladders) if (ladder.user && ladder.user !== elf) stepAwayFrom(elf, ladder.x, TEAMWORK.ladderSpace, -ladder.facing || 1, deltaSeconds);
  }
  for (const elf of crew) elf.lastX = elf.x;
}

// a step away from x if closer than space (elf units); tie: which way to go when right on it
function stepAwayFrom(elf, x, space, tie, deltaSeconds) {
  const gap = space * elfScale(elf);
  const apart = elf.x - x;
  if (Math.abs(apart) >= gap) return;
  const step = (Math.sign(apart) || tie) * Math.min(gap - Math.abs(apart), TEAMWORK.stepAsidePace * elfScale(elf) * deltaSeconds);
  if (isHome(elf)) elf.home += step;   // at home: its spot moves with it, so it doesn't walk straight back into the other
  elf.x += step;
}

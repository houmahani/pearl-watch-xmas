import { TEAMWORK } from "../config/teamwork.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";

// standing still on the snow, and free to shuffle a step (not holding a ladder or a friend)
const SHUFFLES = new Set(["sentry", "guard", "defend", "waitSand", "waitLadder", "rest"]);
const canShuffle = (elf) => !elf.helper && elf.climb <= 0 && !elf.onLadder && SHUFFLES.has(elf.task);
const isHome = (elf) => elf.task === "rest" && Math.abs(elf.x - elf.home) < 2;
const isStanding = (elf) => elf.climb <= 0 && !elf.onLadder && !elf.onTower;

// Two elves never stand on the same spot: one standing still too close to another steps aside, a little each frame.
export function keepApart(deltaSeconds) {
  for (const elf of crew) {
    if (!canShuffle(elf)) continue;
    for (const other of crew) {
      if (other === elf || !isStanding(other)) continue;
      const gap = TEAMWORK.personalSpace * elfScale(elf);
      const apart = elf.x - other.x;
      if (Math.abs(apart) >= gap) continue;
      const away = Math.sign(apart) || (elf.index < other.index ? -1 : 1);
      const step = away * Math.min(gap - Math.abs(apart), TEAMWORK.stepAsidePace * elfScale(elf) * deltaSeconds);
      if (isHome(elf)) elf.home += step;   // at home: its spot moves with it, so it doesn't walk straight back into the other
      elf.x += step;
    }
  }
}

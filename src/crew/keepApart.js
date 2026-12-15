import { TEAMWORK } from "../config/teamwork.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";

// standing still on the snow, and free to shuffle a step (not holding, not at its own home spot)
const SHUFFLES = new Set(["waitLadder", "sentry", "guard", "defend", "waitSand", "rest"]);
const canShuffle = (elf) => !elf.helper && elf.climb <= 0 && !elf.onLadder && SHUFFLES.has(elf.task) && !(elf.task === "rest" && Math.abs(elf.x - elf.home) < 2);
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
      elf.x += away * Math.min(gap - Math.abs(apart), TEAMWORK.stepAsidePace * elfScale(elf) * deltaSeconds);
    }
  }
}

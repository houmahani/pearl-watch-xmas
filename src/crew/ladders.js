import { TEAMWORK } from "../config/teamwork.js";
import { inPixels } from "../world/view.js";
import { groundScreenY } from "../world/screenMapping.js";
import { drawLeaningLadder } from "./perch.js";
import { context } from "../draw/overlay.js";
import { crew } from "./crew.js";

// The ladders standing against the tree: each one stays up a moment after use, for the next elf.
export const ladders = [];
const firstInLine = (ladder) => crew.filter((other) => other.task === "waitLadder" && other.waitingFor === ladder).sort((one, other) => one.waitSince - other.waitSince)[0];

export function ladderNear(screenX) {
  let nearest = null;
  for (const ladder of ladders) {
    const distance = Math.abs(ladder.x - screenX);
    if (distance < inPixels(TEAMWORK.ladderShareDistance) && (!nearest || distance < Math.abs(nearest.x - screenX))) nearest = ladder;
  }
  return nearest;
}
// At the foot of the tree: climb the ladder already there, wait for it, or put up a new one.
// own: tired of waiting, it puts up a ladder of its own
export function takeLadder(elf, topScreenY, scale, { own = false } = {}) {
  const ladder = own ? null : ladderNear(elf.x);
  if (ladder && ladder.user && ladder.user !== elf) return "wait";
  const first = ladder && firstInLine(ladder);
  if (first && first !== elf) return "wait";   // the one who has waited longest goes first
  if (ladder) {
    ladder.user = elf;
    ladder.topY = Math.min(ladder.topY, topScreenY);   // a higher gap: it slides the ladder up a bit
    elf.x = ladder.x;
    elf.facing = ladder.facing;
    elf.ladder = ladder;
    return "climb";
  }
  elf.ladder = { x: elf.x, facing: elf.facing, scale, topY: topScreenY, user: elf, freeSince: null };
  ladders.push(elf.ladder);
  return "climb";
}
export function leaveLadder(elf, seconds) {
  if (!elf.ladder) return;
  elf.ladder.user = null;
  elf.ladder.freeSince = seconds;
  elf.ladder = null;
}
// Ladders nobody has used for a while (and nobody is waiting for) are taken away.
export function foldIdleLadders(seconds, crew) {
  for (let index = ladders.length - 1; index >= 0; index--) {
    const ladder = ladders[index];
    const someoneWaiting = crew.some((elf) => elf.task === "waitLadder" && elf.waitingFor === ladder);
    if (!ladder.user && !someoneWaiting && seconds - ladder.freeSince > TEAMWORK.ladderLinger) ladders.splice(index, 1);
  }
}
const MIN_LADDER_HEIGHT = 30;   // elf units
// swayOf(elf): how far its ladder leans right now (radians), given by the storm (weather/stormLadders.js)
export function drawLadders(swayOf = () => 0) {
  const ground = groundScreenY();
  for (const ladder of ladders) {
    const sway = ladder.user ? swayOf(ladder.user) : 0;
    context.save();
    context.translate(ladder.x, ground); context.rotate(sway); context.translate(-ladder.x, -ground);   // leaning in the storm's wind round its foot
    drawLeaningLadder(ladder.x, ground, ladder.scale, ladder.facing, Math.max(MIN_LADDER_HEIGHT, (ground - ladder.topY) / ladder.scale));
    context.restore();
  }
}

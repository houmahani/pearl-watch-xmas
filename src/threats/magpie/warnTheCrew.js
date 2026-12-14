import { crew } from "../../crew/crew.js";
import { marvel } from "../../wonder/marvel.js";
import { canPlay } from "../../play/canPlay.js";

// The magpie has picked its pearl: the elf nearest to it points at it, so the visitor sees it coming.
export function warnTheCrew(magpie, seconds, duration) {
  const free = crew.filter((elf) => canPlay(elf, seconds)).sort((one, other) => Math.abs(one.x - magpie.x) - Math.abs(other.x - magpie.x));
  if (free[0]) marvel(free[0], seconds, { pose: "point", duration, lookX: magpie.x });
}

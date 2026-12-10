import { pseudoRandom } from "../helpers/math.js";
import { crew } from "./crew.js";

export const GASP = { cooldown: 3, rise: 0.1, hold: 0.35, settle: 0.3, stagger: 0.12 };   // seconds
export let lastGaspTime = -Infinity;
export function triggerGasp(seconds) {
  if (seconds - lastGaspTime < GASP.cooldown) return;
  lastGaspTime = seconds;
  for (const elf of crew) {
    elf.gaspStart = seconds + pseudoRandom(elf.index * 3.1 + seconds) * GASP.stagger;   // not all at once
    elf.frozenUntil = Math.max(elf.frozenUntil, elf.gaspStart + GASP.rise + GASP.hold);   // an elf on a walk finishes it first
  }
}

// How surprised an elf is (0 → 1 → 0): snaps in with a little overshoot, holds, then settles.
export function gaspAmount(elf, seconds) {
  const elapsed = seconds - (elf.gaspStart ?? -Infinity);
  if (elapsed < 0 || elapsed > GASP.rise + GASP.hold + GASP.settle) return 0;
  if (elapsed < GASP.rise) {
    const progress = elapsed / GASP.rise;
    return 1 + 0.25 * Math.sin(progress * Math.PI) - (1 - progress) ** 3;   // overshoot, then lands on 1
  }
  if (elapsed < GASP.rise + GASP.hold) return 1;
  const settling = (elapsed - GASP.rise - GASP.hold) / GASP.settle;
  return 1 - settling * settling;
}

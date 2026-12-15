import { pseudoRandom } from "../helpers/math.js";
import { crew } from "./crew.js";
import { POSE_TIMES } from "../config/elf.js";
import { gaspEnvelope } from "../elf/gasp.js";
import { gaspSound } from "../sound/elfVoice.js";

export const GASP = { cooldown: 3, stagger: 0.12 };   // seconds
export let lastGaspTime = -Infinity;
export function triggerGasp(seconds) {
  if (seconds - lastGaspTime < GASP.cooldown) return;
  lastGaspTime = seconds;
  for (const elf of crew) {
    elf.gaspStart = seconds + pseudoRandom(elf.index * 3.1 + seconds) * GASP.stagger;   // not all at once
    elf.frozenUntil = Math.max(elf.frozenUntil, elf.gaspStart + POSE_TIMES.gaspRise + POSE_TIMES.gaspHold);   // an elf on a walk finishes it first
    if (!elf.helper && !elf.ill) gaspSound(elf.personality, elf.gaspStart - seconds);
  }
}

// How surprised an elf is (0 → 1 → 0), the same shape as on the characters page.
export function gaspAmount(elf, seconds) {
  return gaspEnvelope(seconds - (elf.gaspStart ?? -Infinity));
}

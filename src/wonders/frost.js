import { uniform } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";

const FROST = WONDERS.frost;
// how much frost lies on the tree (0 … 1), read by scene/frostOnDots.js
export const frostShow = uniform(0);
const state = { since: null };
const FADE_SECONDS = 2.5;

// The frost: the tree turns icy and sparkles; Frost is delighted (it's its night), the others marvel.
export function startFrost(seconds) {
  state.since = seconds;
  const frost = crew.find((elf) => elf.personality === "perfectionist");
  for (const elf of crew) if (!elf.helper && elf.climb <= 0 && !elf.ill) marvel(elf, seconds, { pose: elf === frost ? "dance" : "admire", duration: FROST.marvelSeconds, delay: 1.2, facingUs: elf === frost });
  speak(frost ?? crew[0], "frost", { urgent: true });
}
export function stepFrost(seconds) {
  if (state.since === null) { frostShow.value = 0; return; }
  const since = seconds - state.since;
  frostShow.value = Math.max(0, Math.min(1, since / FADE_SECONDS, (FROST.seconds - since) / FADE_SECONDS));
  if (since > FROST.seconds) state.since = null;
}

import { uniform } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { behold } from "./behold.js";

const FROST = WONDERS.frost;
// how much frost lies on the tree (0 … 1), read by scene/frostOnDots.js
export const frostShow = uniform(0);
const state = { since: null };
const FADE_SECONDS = 2.5;

// The frost: the tree turns icy and sparkles; Frost is delighted (it's its night), the others marvel.
export function startFrost(seconds) {
  state.since = seconds;
  behold(seconds, { aweSeconds: 3, reactSeconds: FROST.marvelSeconds, react: "clap", reactions: { perfectionist: "dance", sleepy: "slowClap" }, words: "frost", answer: "frostAnswer", firstSpeaker: "perfectionist" });
}
export function stepFrost(seconds) {
  if (state.since === null) { frostShow.value = 0; return; }
  const since = seconds - state.since;
  frostShow.value = Math.max(0, Math.min(1, since / FADE_SECONDS, (FROST.seconds - since) / FADE_SECONDS));
  if (since > FROST.seconds) state.since = null;
}

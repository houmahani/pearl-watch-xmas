import { WONDERS } from "../config/wonders.js";
import { auroraShow } from "./skyWonders.js";
import { behold } from "./behold.js";

const AURORA = WONDERS.aurora;
const state = { since: null };
const FADE_SECONDS = 3;

// The northern lights: curtains of light sway over the sky; the elves on the ground dance under them.
export function startAurora(seconds) {
  state.since = seconds;
  behold(seconds, { lookX: innerWidth / 2, aweSeconds: 4, stagger: 0.7, react: "dance", reactSeconds: AURORA.danceSeconds, words: "aurora", answer: "auroraAnswer", firstSpeaker: "eager" });
}
export function stepAurora(seconds) {
  if (state.since === null) { auroraShow.value = 0; return; }
  const since = seconds - state.since;
  auroraShow.value = Math.min(1, since / FADE_SECONDS, (AURORA.seconds - since) / FADE_SECONDS);
  if (since > AURORA.seconds) state.since = null;
}

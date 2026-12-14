import { uniform } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { behold } from "./behold.js";

const SNOW = WONDERS.firstSnow;
// the extra snow falling right now (a share of the flakes), read by snow/fallingSnow.js
export const extraSnow = uniform(0);
const state = { startedAt: null };

// The first snow of the year: it swells and fades over a few seconds; the elves look up in awe, then hold out their hands to catch it.
export function startFirstSnow(seconds) {
  state.startedAt = seconds;
  behold(seconds, { aweSeconds: 2.5, react: "catch", reactSeconds: SNOW.marvelSeconds, reactions: { clumsy: "dance" }, words: "firstSnow", answer: "firstSnowAnswer", firstSpeaker: "eager" });
}
export function stepFirstSnow(seconds) {
  if (state.startedAt === null) { extraSnow.value = 0; return; }
  const share = (seconds - state.startedAt) / SNOW.seconds;
  extraSnow.value = share >= 1 ? 0 : Math.sin(share * Math.PI) * SNOW.extraSnow;
  if (share >= 1) state.startedAt = null;
}

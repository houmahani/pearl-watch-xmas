import { WONDERS } from "../config/wonders.js";
import { auroraShow } from "./skyWonders.js";
import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";

const AURORA = WONDERS.aurora;
const state = { since: null };
const FADE_SECONDS = 3;

// The northern lights: curtains of light sway over the sky; the elves on the ground dance under them.
export function startAurora(seconds) {
  state.since = seconds;
  const dancers = crew.filter((elf) => !elf.helper && elf.climb <= 0 && !elf.ill);
  dancers.forEach((elf, order) => marvel(elf, seconds, { pose: "dance", duration: AURORA.danceSeconds, delay: 1.5 + order * 0.5, facingUs: true }));
  speak(dancers[0], "aurora", { urgent: true });
}
export function stepAurora(seconds) {
  if (state.since === null) { auroraShow.value = 0; return; }
  const since = seconds - state.since;
  auroraShow.value = Math.min(1, since / FADE_SECONDS, (AURORA.seconds - since) / FADE_SECONDS);
  if (since > AURORA.seconds) state.since = null;
}

import { uniform } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";

const SNOW = WONDERS.firstSnow;
// the extra snow falling right now (a share of the flakes), read by snow/fallingSnow.js
export const extraSnow = uniform(0);
const state = { startedAt: null };

// The first snow of the year: it swells and fades over a few seconds; the elves on the ground stop, look up and hold out their hands.
export function startFirstSnow(seconds) {
  state.startedAt = seconds;
  const onTheGround = crew.filter((elf) => !elf.helper && elf.climb <= 0 && !elf.ill);
  onTheGround.forEach((elf, order) => marvel(elf, seconds, { pose: "catch", duration: SNOW.marvelSeconds, delay: order * 0.4, lookX: elf.x }));
  speak(onTheGround[0], "firstSnow", { urgent: true });
}
export function stepFirstSnow(seconds) {
  if (state.startedAt === null) { extraSnow.value = 0; return; }
  const share = (seconds - state.startedAt) / SNOW.seconds;
  extraSnow.value = share >= 1 ? 0 : Math.sin(share * Math.PI) * SNOW.extraSnow;
  if (share >= 1) state.startedAt = null;
}

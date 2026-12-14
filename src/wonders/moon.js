import { WONDERS } from "../config/wonders.js";
import { moonRise, moonShow } from "./skyWonders.js";
import { crew } from "../crew/crew.js";
import { behold } from "./behold.js";

const MOON = WONDERS.moon;
const state = { risingSince: null };
const FADE_IN_SECONDS = 2;

// The full moon rises behind the tree and stays the night; Moss, for once, is wide awake to look at it, and the others look too.
export function startMoonrise(seconds) {
  state.risingSince = seconds;
  const moss = crew.find((elf) => elf.personality === "sleepy");
  if (moss) moss.wokenAt = seconds;   // even on its perch it opens its eyes
  behold(seconds, { lookX: innerWidth * MOON.x, aweSeconds: 4, reactSeconds: MOON.marvelSeconds, react: "point", reactions: { sleepy: "stare", clumsy: "blowKiss" }, words: "moon", answer: "moonAnswer", firstSpeaker: "sleepy" });
}
export function stepMoon(seconds) {
  if (state.risingSince === null) { moonShow.value = 0; return; }
  const since = seconds - state.risingSince;
  moonShow.value = Math.min(1, since / FADE_IN_SECONDS);
  moonRise.value = Math.min(1, since / MOON.riseSeconds);
}
// a new night: the moon is gone until it rises again
export const setMoonDown = () => { state.risingSince = null; };

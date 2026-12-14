import { WONDERS } from "../config/wonders.js";
import { moonRise, moonShow } from "./skyWonders.js";
import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";

const MOON = WONDERS.moon;
const state = { risingSince: null };
const FADE_IN_SECONDS = 2;

// The full moon rises behind the tree and stays the night; Moss, for once, is wide awake to look at it, and the others look too.
export function startMoonrise(seconds) {
  state.risingSince = seconds;
  const lookX = innerWidth * MOON.x;
  const moss = crew.find((elf) => elf.personality === "sleepy");
  for (const elf of crew) if (!elf.helper && elf.climb <= 0 && !elf.ill) marvel(elf, seconds, { pose: elf === moss ? "stare" : "point", duration: MOON.marvelSeconds, delay: 1, lookX });
  if (moss) moss.wokenAt = seconds;   // even on its perch it opens its eyes
  speak(moss ?? crew[0], "moon", { urgent: true });
}
export function stepMoon(seconds) {
  if (state.risingSince === null) { moonShow.value = 0; return; }
  const since = seconds - state.risingSince;
  moonShow.value = Math.min(1, since / FADE_IN_SECONDS);
  moonRise.value = Math.min(1, since / MOON.riseSeconds);
}
// a new night: the moon is gone until it rises again
export const setMoonDown = () => { state.risingSince = null; };

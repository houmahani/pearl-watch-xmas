import { uniform } from "three/tsl";
import { GUST, STORM } from "../config/weather.js";
import { evening } from "../evening/eveningClock.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { playSound } from "../sound/sounds.js";
import { lerp } from "../helpers/math.js";
import { blowGrainsOff } from "./blowGrainsOff.js";
import { sandWind } from "../sand/stepSand.js";
import { blowMagpiesAway } from "../threats/magpie/magpies.js";
import { blowBirdsAway } from "../bird/bird.js";
import { blowGeeseAway } from "../wonders/geese.js";

// the magpies, the little birds and the geese are all carried off downwind
function blowEverythingAway(seconds, direction) {
  blowMagpiesAway(seconds, direction);
  blowBirdsAway(seconds, direction);
  blowGeeseAway(seconds, direction);
}

const testing = () => ADDRESS_OPTIONS.gust || ADDRESS_OPTIONS.storm;
const firstAfter = () => (testing() ? 1 : GUST.firstAfter);
const nextWait = () => (testing() ? GUST.testEvery : lerp(GUST.everyMin, GUST.everyMax, Math.random()));

// The gust: when it started, which way it blows (1 = to the right), how many tears it has made so far, and whether it is a snowstorm (longer, heavier).
export const gust = { startedAt: -Infinity, direction: 1, nextAt: null, knocksDone: 0, storm: false, duration: GUST.duration, knocks: GUST.knocks, flakes: GUST.flakes };
// how hard the storm blows right now (0–1, signed by its direction): thickens and blows the falling snow
export const stormWind = uniform(0);
const isStormNext = () => ADDRESS_OPTIONS.storm || (evening.progress >= STORM.from && Math.random() < STORM.chance);

// A gust (or a storm) starts now; the game's director calls it (directed), otherwise it comes by itself now and then.
export function startGust(seconds, storm = isStormNext()) {
  const kind = storm ? STORM : GUST;
  Object.assign(gust, { startedAt: seconds, direction: Math.random() < 0.5 ? 1 : -1, knocksDone: 0, storm, duration: kind.duration, knocks: kind.knocks, flakes: kind.flakes });
  gust.nextAt = seconds + gust.duration + nextWait();
  playSound("wind", gust.duration);
  if (storm) blowEverythingAway(seconds, gust.direction);   // nothing flies against a storm
}
export const isBlowing = (seconds) => seconds - gust.startedAt < gust.duration;

export function stepGust(seconds, directed = false) {
  gust.nextAt ??= seconds + firstAfter();
  if (!directed && seconds >= gust.nextAt) startGust(seconds);
  stormWind.value = gust.storm ? gustStrength(seconds) * gust.direction : 0;
  sandWind.value = stormWind.value;   // the loose grains go with it, on the GPU (sand/stepSand.js)
  const blowing = seconds - gust.startedAt;
  if (blowing > gust.duration) return;
  const due = Math.floor((blowing / gust.duration) * gust.knocks);
  for (; gust.knocksDone < due; gust.knocksDone++) blowGrainsOff(gust.direction, gust.storm ? STORM.knockRadius : GUST.knockRadius, gust.storm ? STORM.biteCells : 0);
}
// 0 → 1 → 0 over the gust
export function gustStrength(seconds) {
  const share = (seconds - gust.startedAt) / gust.duration;
  return share < 0 || share > 1 ? 0 : Math.sin(share * Math.PI) ** 0.5;
}
export const isShivering = (seconds) => seconds - gust.startedAt < gust.duration + GUST.shiverAfter;

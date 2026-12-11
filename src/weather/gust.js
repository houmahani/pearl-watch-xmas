import { GUST } from "../config/weather.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { lerp } from "../helpers/math.js";
import { blowGrainsOff } from "./blowGrainsOff.js";

const firstAfter = () => (ADDRESS_OPTIONS.gust ? 1 : GUST.firstAfter);
const nextWait = () => (ADDRESS_OPTIONS.gust ? GUST.testEvery : lerp(GUST.everyMin, GUST.everyMax, Math.random()));

// The gust: when it started, which way it blows (1 = to the right), how many tears it has made in the tree so far.
export const gust = { startedAt: -Infinity, direction: 1, nextAt: null, knocksDone: 0 };

export function stepGust(seconds) {
  gust.nextAt ??= seconds + firstAfter();
  if (seconds >= gust.nextAt) {
    Object.assign(gust, { startedAt: seconds, direction: Math.random() < 0.5 ? 1 : -1, knocksDone: 0 });
    gust.nextAt = seconds + GUST.duration + nextWait();
  }
  const blowing = seconds - gust.startedAt;
  if (blowing > GUST.duration) return;
  const due = Math.floor((blowing / GUST.duration) * GUST.knocks);
  for (; gust.knocksDone < due; gust.knocksDone++) blowGrainsOff(gust.direction);
}
// 0 → 1 → 0 over the gust
export function gustStrength(seconds) {
  const share = (seconds - gust.startedAt) / GUST.duration;
  return share < 0 || share > 1 ? 0 : Math.sin(share * Math.PI) ** 0.5;
}
export const isShivering = (seconds) => seconds - gust.startedAt < GUST.duration + GUST.shiverAfter;

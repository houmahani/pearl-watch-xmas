import { EVENING } from "../config/evening.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// a piecewise line through [from, to] pairs, and its inverse
const along = (pairs, value, from, to) => {
  for (let index = 1; index < pairs.length; index++) {
    const [startIn, startOut] = [pairs[index - 1][from], pairs[index - 1][to]], [endIn, endOut] = [pairs[index][from], pairs[index][to]];
    if (value <= endIn) return startOut + (endOut - startOut) * (value - startIn) / Math.max(endIn - startIn, 1e-6);
  }
  return pairs[pairs.length - 1][to];
};
const progressAt = (time) => along(EVENING.pace, time, 0, 1);
const timeAt = (progress) => along(EVENING.pace, progress, 1, 0);

// How far into the evening we are: 0 = late afternoon on arrival, 1 = night. It stops at night.
// The clock runs evenly (time); the evening's progress follows EVENING.pace, so the change of light is quick. Setting progress (the panel) moves the clock there.
export const evening = { progress: ADDRESS_OPTIONS.evening ?? 0, paused: false, speed: ADDRESS_OPTIONS.eveningSpeed };
const clockState = { time: timeAt(evening.progress), progress: evening.progress };

export function stepEveningClock(deltaSeconds) {
  if (evening.progress !== clockState.progress) clockState.time = timeAt(evening.progress);
  if (!evening.paused) clockState.time = Math.min(1, clockState.time + deltaSeconds * evening.speed / EVENING.seconds);
  evening.progress = clockState.progress = progressAt(clockState.time);
  return evening.progress;
}
// the moment we're in, by name (for the debug panel and the status line)
export function eveningMomentName() {
  return EVENING.moments.reduce((current, moment) => (evening.progress >= moment.at ? moment : current)).name;
}

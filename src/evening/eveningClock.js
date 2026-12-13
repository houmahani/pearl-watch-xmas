import { EVENING } from "../config/evening.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// How far into the evening we are: 0 = late afternoon on arrival, 1 = night. It stops at night.
export const evening = { progress: ADDRESS_OPTIONS.evening ?? 0, paused: false, speed: ADDRESS_OPTIONS.eveningSpeed };

export function stepEveningClock(deltaSeconds) {
  if (evening.paused) return evening.progress;
  evening.progress = Math.min(1, evening.progress + deltaSeconds * evening.speed / EVENING.seconds);
  return evening.progress;
}
// the moment we're in, by name (for the debug panel and the status line)
export function eveningMomentName() {
  return EVENING.moments.reduce((current, moment) => (evening.progress >= moment.at ? moment : current)).name;
}

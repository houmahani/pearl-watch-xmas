import { STORM } from "../config/weather.js";

// How far the storm has carried something since it caught it (direction: 1 to the right): faster and faster downwind, tumbling up and down.
export function blownOffset(blownAt, direction, seconds, phase = 0) {
  const caught = Math.max(0, seconds - blownAt);
  return { x: direction * caught ** 2 * STORM.blowAway.push / 2, y: Math.sin(caught * STORM.blowAway.spin + phase) * STORM.blowAway.tumble * Math.min(1, caught * 2) };
}

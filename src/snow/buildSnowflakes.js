import { SNOW } from "../config/snow.js";

const NEAR_GROWTH = 0.8;   // how much bigger the closest flakes are
const randomIn = ([from, to]) => from + Math.random() * (to - from);

// Where each flake falls: across, in depth, its size (bigger close to the camera) and its own roll (pace, start, opacity).
export function buildSnowflakes() {
  const { count, x, z, size } = SNOW.falling;
  const flakes = new Float32Array(count * 4);
  for (let flakeIndex = 0; flakeIndex < count; flakeIndex++) {
    const depth = randomIn(z);
    const closeness = (depth - z[0]) / (z[1] - z[0]);
    flakes.set([(Math.random() * 2 - 1) * x * (1 - closeness * 0.5), depth, randomIn(size) * (1 + closeness * NEAR_GROWTH), Math.random()], flakeIndex * 4);
  }
  return flakes;
}

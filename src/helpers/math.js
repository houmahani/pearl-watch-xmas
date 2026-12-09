

export const toRadians = (degrees) => degrees * Math.PI / 180;
export const fromAngle = (origin, angle, length) => ({ x: origin.x + Math.sin(angle) * length, y: origin.y + Math.cos(angle) * length });
export const lerp = (from, to, amount) => from + (to - from) * amount;
export function pseudoRandom(seed) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

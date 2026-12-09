import { DUST } from "../../config/look.js";
import { pickFrom, randomIn, writeSpeck } from "../writeSpeck.js";

const SOFTNESS = 0.45;   // out of focus

// big soft grains close to the camera, low in the frame: depth
export function placeForegroundDust(layout, firstIndex) {
  const { foreground } = DUST;
  for (let index = 0; index < foreground.count; index++) {
    const position = { x: (Math.random() * 2 - 1) * foreground.x, y: randomIn(foreground.y), z: randomIn(foreground.z) };
    writeSpeck(layout, firstIndex + index, { position, size: randomIn(foreground.size), colour: pickFrom(DUST.foregroundColours),
      opacity: randomIn(foreground.opacity), softness: SOFTNESS, drift: foreground.drift, speed: foreground.speed });
  }
  return foreground.count;
}

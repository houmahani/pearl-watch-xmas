import { WORLD } from "../../config/grid.js";
import { DUST } from "../../config/look.js";
import { pickFrom, randomIn, writeSpeck } from "../writeSpeck.js";

// motes floating all over the scene, far from the tree too, so the sky is never empty and has depth: fine ones, and big soft bokeh
export const placeSkyDust = (layout, firstIndex) => placeMotes(layout, firstIndex, DUST.sky);
export const placeBokehDust = (layout, firstIndex) => placeMotes(layout, firstIndex, DUST.bokeh);

function placeMotes(layout, firstIndex, sky) {
  for (let index = 0; index < sky.count; index++) {
    const position = {
      x: (Math.random() - 0.5) * WORLD.width * sky.x,
      y: WORLD.bottom + Math.random() ** sky.lowBias * WORLD.height * sky.height,
      z: randomIn(sky.z),
    };
    writeSpeck(layout, firstIndex + index, { position, size: randomIn(sky.size), colour: pickFrom(sky.colours), opacity: randomIn(sky.opacity), softness: sky.softness, drift: randomIn(sky.drift), speed: randomIn(sky.speed) });
  }
  return sky.count;
}

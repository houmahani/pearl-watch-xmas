import { instancedArray } from "three/tsl";
import { GRID } from "../config/grid.js";
import { SENSES } from "../config/senses.js";

export const TILES = { width: GRID.width / SENSES.tileSize, height: GRID.height / SENSES.tileSize };
export const tileCount = TILES.width * TILES.height;
// one vec4 per tile: x = tree grains missing, y = loose grains, z = "busy" trail, w = "danger" trail
export const senseMap = instancedArray(tileCount, "vec4");
export const trailScratch = instancedArray(tileCount, "vec2");   // the trails' next values, before they are copied back

import { instancedArray, uniform } from "three/tsl";
import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { buildStarGrid } from "../star/buildStarGrid.js";

export const cellCount = GRID.width * GRID.height;
export const initialStar = buildStarGrid();
export const cells = instancedArray(initialStar.cells, "uint");
export const starMask = instancedArray(initialStar.starMask, "uint");
export const homeColours = instancedArray(initialStar.homeColours, "uint");
// Shared counters: [0] grains missing from the star, [2] placed this job, [3 + elf] grains in that elf's bowl.
export const counters = instancedArray(new Uint32Array(3 + SETTINGS.crewSize + SETTINGS.maxHelpers), "uint").toAtomic();

export const hit = { cellX: uniform(-1000), cellY: uniform(-1000), radius: uniform(SETTINGS.hitRadius) };
export const slideChance = uniform(SETTINGS.slideChance);

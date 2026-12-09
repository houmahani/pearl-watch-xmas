import { SHAPE } from "../config/shapes.js";

// Where grains go, measured from the shape's reference image:
// for each cell, 3 bytes = [chance of a grain 0–255, how dark its specks are 0–255, which speck colour (palette index)].
// Generated offline from the image's dark specks, fitted onto the grid (see data/README.md).
export const styleDensityUrl = new URL(`../data/styleDensity${SHAPE.dataSuffix}.bin`, import.meta.url);
export const styleDensity = new Uint8Array(await (await fetch(styleDensityUrl)).arrayBuffer());

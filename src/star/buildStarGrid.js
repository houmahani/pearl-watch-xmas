import { CELL, GRID } from "../config/grid.js";
import { STAR } from "../config/star.js";
import { starGeometry } from "./starGeometry.js";
import { styleDensity } from "./styleDensity.js";

export function buildStarGrid() {
  const cells = new Uint32Array(GRID.width * GRID.height);
  const starMask = new Uint32Array(GRID.width * GRID.height);   // 1 where the star had a grain: grains may only go back there
  const homeColours = new Uint32Array(GRID.width * GRID.height); // each spot's own speck colour, so repairs look the same
  const { centreX, centreY, outerRadius } = starGeometry();
  let grainCount = 0;
  for (let cellIndex = 0; cellIndex < cells.length; cellIndex++) {
    const cellX = cellIndex % GRID.width, cellY = Math.floor(cellIndex / GRID.width);
    const distanceFromCentre = Math.hypot(cellX - centreX, cellY - centreY) / outerRadius;
    // more grains towards the centre: 1 + boost at the centre, fading to 1 (no change) at the tips
    const nearCentre = Math.max(0, 1 - distanceFromCentre);
    const centreFactor = 1 + STAR.centreBoost * nearCentre * nearCentre;
    const chance = styleDensity[cellIndex * 3] / 255 * centreFactor * STAR.densityGain;
    if (Math.random() >= chance) continue;
    // darkness follows the image's specks, with a little randomness
    const darkness = styleDensity[cellIndex * 3 + 1] / 255;
    const shade = Math.max(0, Math.min(255, Math.floor((darkness * 0.8 + Math.random() * 0.3) * 255)));
    const colourIndex = styleDensity[cellIndex * 3 + 2];   // the speck colour at this spot in the style frame
    cells[cellIndex] = CELL.held | (shade << 8) | (colourIndex << 16);
    starMask[cellIndex] = 1;
    homeColours[cellIndex] = colourIndex;
    grainCount++;
  }
  return { cells, starMask, homeColours, grainCount };
}

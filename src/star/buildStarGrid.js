import { CELL, GRID } from "../config/grid.js";
import { STAR } from "../config/star.js";
import { starGeometry } from "./starGeometry.js";
import { styleDensity } from "./styleDensity.js";
import { pickEvenCells } from "./evenSpacing.js";
import { measuredDots } from "./measuredDots.js";

// the tree as the reference's own dots: one grain per dot, its size in the shade bits, its colour index
function placeMeasuredDots(cells, starMask, homeLooks) {
  for (const { cellIndex, size, colourIndex, spot } of measuredDots) {
    cells[cellIndex] = (CELL.held | (size << 8) | (colourIndex << 16) | (spot << 24)) >>> 0;
    starMask[cellIndex] = 1;
    homeLooks[cellIndex] = cells[cellIndex] & ~3;
  }
  return { cells, starMask, homeLooks, grainCount: measuredDots.length };
}

export function buildStarGrid() {
  const cells = new Uint32Array(GRID.width * GRID.height);
  const starMask = new Uint32Array(GRID.width * GRID.height);   // 1 where the star had a grain: grains may only go back there
  const homeLooks = new Uint32Array(GRID.width * GRID.height); // each spot's own grain look (size, colour, spot in the cell), so a repaired grain is the very one that was there
  if (measuredDots) return placeMeasuredDots(cells, starMask, homeLooks);
  const { centreX, centreY, outerRadius } = starGeometry();
  let grainCount = 0;
  const densityAt = (cellIndex) => styleDensity[cellIndex * 3] / 255;
  const chanceAt = (cellIndex) => {
    const cellX = cellIndex % GRID.width, cellY = Math.floor(cellIndex / GRID.width);
    // more grains towards the centre: 1 + boost at the centre, fading to 1 (no change) at the tips
    const nearCentre = Math.max(0, 1 - Math.hypot(cellX - centreX, cellY - centreY) / outerRadius);
    // densityContrast above 1: grains gather where the reference is dense (the branches) and thin out in between
    return Math.pow(densityAt(cellIndex), STAR.densityContrast) * (1 + STAR.centreBoost * nearCentre * nearCentre) * STAR.densityGain;
  };
  // evenly spaced (the tree's branches) or each cell on its own chance
  const evenCells = STAR.evenSpacing && pickEvenCells(chanceAt, STAR.evenSpacing);
  for (let cellIndex = 0; cellIndex < cells.length; cellIndex++) {
    if (evenCells ? !evenCells[cellIndex] : Math.random() >= chanceAt(cellIndex)) continue;
    // darkness follows the image's specks, with a little randomness
    const darkness = styleDensity[cellIndex * 3 + 1] / 255;
    const shade = Math.max(0, Math.min(255, Math.floor((darkness * 0.8 + Math.random() * 0.3) * 255)));
    const colourIndex = styleDensity[cellIndex * 3 + 2];   // the speck colour at this spot in the style frame
    cells[cellIndex] = CELL.held | (shade << 8) | (colourIndex << 16);
    starMask[cellIndex] = 1;
    homeLooks[cellIndex] = cells[cellIndex] & ~3;
    grainCount++;
  }
  return { cells, starMask, homeLooks, grainCount };
}

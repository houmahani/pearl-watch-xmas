import { GRID, WORLD } from "../../config/grid.js";
import { DUST } from "../../config/look.js";
import { starGeometry } from "../../star/starGeometry.js";
import { pickFrom, randomIn, writeSpeck } from "../writeSpeck.js";

const CELL_WORLD = WORLD.width / GRID.width;
const DEPTH = 0.3;   // world units in front of / behind the grains' plane

// fine dust starting near the shape's own grains, pushed outwards: it follows the shape and escapes all around
export function placeAroundDust(layout, firstIndex, heldCells) {
  const { centreX, centreY } = starGeometry();
  for (let index = 0; index < DUST.around.count; index++) {
    const home = pickFrom(heldCells);
    const cellX = home % GRID.width, cellY = Math.floor(home / GRID.width);
    const awayAngle = Math.atan2(cellY - centreY, cellX - centreX) + (Math.random() - 0.5) * 2;
    const distance = Math.abs(Math.random() + Math.random() - 1) * DUST.around.spread;
    const offsetX = cellX + Math.cos(awayAngle) * distance, offsetY = cellY + Math.sin(awayAngle) * distance;
    const position = {
      x: offsetX * CELL_WORLD - WORLD.width / 2,
      y: Math.max(WORLD.bottom + 0.01, WORLD.bottom + WORLD.height - offsetY * CELL_WORLD),
      z: (Math.random() * 2 - 1) * DEPTH,
    };
    writeSpeck(layout, firstIndex + index, { position, size: randomIn(DUST.around.size) * CELL_WORLD, colour: pickFrom(DUST.colours),
      opacity: randomIn(DUST.around.opacity), drift: DUST.around.drift, speed: DUST.around.speed });
  }
  return DUST.around.count;
}

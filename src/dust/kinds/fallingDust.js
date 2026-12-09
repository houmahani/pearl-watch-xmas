import { GRID, WORLD } from "../../config/grid.js";
import { DUST } from "../../config/look.js";
import { pickFrom, randomIn, writeSpeck } from "../writeSpeck.js";

const CELL_WORLD = WORLD.width / GRID.width;

// now and then a grain comes loose from the shape and drifts down to the ground, swaying like a leaf
export function placeFallingDust(layout, firstIndex, heldCells) {
  const { falling } = DUST;
  for (let index = 0; index < falling.count; index++) {
    const home = pickFrom(heldCells);
    const position = {
      x: (home % GRID.width) * CELL_WORLD - WORLD.width / 2,
      y: WORLD.bottom + WORLD.height - Math.floor(home / GRID.width) * CELL_WORLD,
      z: (Math.random() * 2 - 1) * 0.2,
    };
    const size = randomIn(falling.size) * CELL_WORLD;
    const fall = { distance: position.y - WORLD.bottom - size / 2, seconds: randomIn(falling.seconds), sway: falling.sway };
    writeSpeck(layout, firstIndex + index, { position, size, colour: pickFrom(DUST.colours), opacity: randomIn(falling.opacity), fall });
  }
  return falling.count;
}

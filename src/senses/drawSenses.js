import { SENSES, SENSE_COLOURS } from "../config/senses.js";
import { context } from "../draw/overlay.js";
import { cellToScreen } from "../world/screenMapping.js";
import { TILES } from "./senseMaps.js";
import { senseAt } from "./senses.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// switched on by ?senses or the debug panel
export const senseView = { visible: ADDRESS_OPTIONS.senses };

const QUARTER_TILE = SENSES.tileSize * SENSES.tileSize / 4;   // grains in a quarter of a tile
const SHOWN = [["damage", QUARTER_TILE], ["loose", QUARTER_TILE], ["busy", 0.5], ["danger", 0.5]];   // each sense, with the value drawn fully opaque
const MAX_OPACITY = 0.85;

// draws what the elves sense, one tinted square per tile.
export function drawSenses() {
  const topLeft = cellToScreen(0, 0);
  const bottomRight = cellToScreen(SENSES.tileSize, SENSES.tileSize);
  const tileWidth = bottomRight.x - topLeft.x, tileHeight = bottomRight.y - topLeft.y;
  for (let tileY = 0; tileY < TILES.height; tileY++) {
    for (let tileX = 0; tileX < TILES.width; tileX++) {
      for (const [kind, fullValue] of SHOWN) {
        const amount = Math.min(1, senseAt(kind, tileX, tileY) / fullValue);
        if (amount < 0.02) continue;
        const corner = cellToScreen(tileX * SENSES.tileSize, tileY * SENSES.tileSize);
        context.fillStyle = SENSE_COLOURS[kind].replace("A", (amount * MAX_OPACITY).toFixed(2));
        context.fillRect(corner.x, corner.y, tileWidth, tileHeight);
      }
    }
  }
}

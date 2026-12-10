import { SENSES } from "../config/senses.js";
import { TILES } from "./senseMaps.js";
import { senseAt, senseSnapshot } from "./senses.js";

const MIN_TILE_DAMAGE = 1;   // grains missing before a tile counts (small ones score low, but they get done in the end)
const cache = { snapshot: null, tiles: [], largestPatch: 1 };

// The tiles with a hole, each with the damage around it (3×3 tiles), rebuilt when a new copy of the maps arrives.
export function damagedTiles() {
  if (cache.snapshot === senseSnapshot) return cache;
  cache.snapshot = senseSnapshot;
  cache.tiles = [];
  cache.largestPatch = 1;
  for (let tileY = 0; tileY < TILES.height; tileY++) {
    for (let tileX = 0; tileX < TILES.width; tileX++) {
      if (senseAt("damage", tileX, tileY) < MIN_TILE_DAMAGE) continue;
      let patch = 0;
      for (let offsetY = -1; offsetY <= 1; offsetY++) for (let offsetX = -1; offsetX <= 1; offsetX++) patch += senseAt("damage", tileX + offsetX, tileY + offsetY);
      cache.tiles.push({
        tileX, tileY, patch,
        cellX: (tileX + 0.5) * SENSES.tileSize, cellY: (tileY + 0.5) * SENSES.tileSize,
        busy: senseAt("busy", tileX, tileY), danger: senseAt("danger", tileX, tileY),
      });
      cache.largestPatch = Math.max(cache.largestPatch, patch);
    }
  }
  return cache;
}

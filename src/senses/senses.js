import { renderer } from "../render/renderer.js";
import { SENSES } from "../config/senses.js";
import { TILES, senseMap, tileCount } from "./senseMaps.js";
import { tallyTiles } from "./tallyTiles.js";
import { flushMarks } from "./trailMarks.js";
import { setTrailFade, settleTrails, spreadTrails } from "./spreadTrails.js";

// The elves' copy of the maps: 4 numbers per tile (missing, loose, busy, danger), a frame or two late.
export let senseSnapshot = new Float32Array(tileCount * 4);
const reading = { busy: false, lastTime: -Infinity };

export function stepSenses(seconds, deltaSeconds) {
  renderer.compute(tallyTiles);
  flushMarks();
  setTrailFade(deltaSeconds);
  renderer.compute(spreadTrails);
  renderer.compute(settleTrails);
  if (reading.busy || seconds - reading.lastTime < SENSES.readEvery) return;
  reading.busy = true;
  reading.lastTime = seconds;
  renderer.getArrayBufferAsync(senseMap.value)
    .then((buffer) => { senseSnapshot = new Float32Array(buffer); })
    .catch(() => {})
    .finally(() => { reading.busy = false; });
}

const SENSE_CHANNELS = { damage: 0, loose: 1, busy: 2, danger: 3 };
// What the elves can ask: how much of a sense there is in a tile.
export function senseAt(kind, tileX, tileY) {
  if (tileX < 0 || tileY < 0 || tileX >= TILES.width || tileY >= TILES.height) return 0;
  return senseSnapshot[(tileY * TILES.width + tileX) * 4 + SENSE_CHANNELS[kind]];
}
export const tileOfCell = (cellX, cellY) => ({ x: Math.floor(cellX / SENSES.tileSize), y: Math.floor(cellY / SENSES.tileSize) });

const totals = { snapshot: null, values: [0, 0, 0, 0] };
// The whole map's amount of a sense (how many grains are missing, lying loose…), worked out once per copy.
export function senseTotal(kind) {
  if (totals.snapshot !== senseSnapshot) {
    totals.snapshot = senseSnapshot;
    totals.values = [0, 0, 0, 0];
    for (let index = 0; index < senseSnapshot.length; index++) totals.values[index % 4] += senseSnapshot[index];
  }
  return totals.values[SENSE_CHANNELS[kind]];
}

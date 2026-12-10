import { inCells } from "./grid.js";

// The elves' senses: the grid seen in tiles, with trails that fade and spread (src/senses/).
export const SENSES = {
  tileSize: inCells(2),        // cells per side of one tile
  readEvery: 0.15,             // seconds between two copies of the maps for the elves
  busyHalfLife: 1.5,           // seconds for a "working here" trail to fade to half
  dangerHalfLife: 6,           // seconds for the visitor's hand trail to fade to half
  spread: 0.12,                // share of a tile's trail that leaks to its neighbours each frame
  markRadius: 3,               // tiles reached by one mark
  busyRate: 2,                 // trail laid per second by an elf at work
  dangerRate: 30,              // trail laid per second by the dragging hand
};
// colours of the ?senses view (debug only)
export const SENSE_COLOURS = { damage: "rgba(190, 80, 220, A)", loose: "rgba(70, 140, 255, A)", busy: "rgba(40, 200, 180, A)", danger: "rgba(255, 140, 40, A)" };

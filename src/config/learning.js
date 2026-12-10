import { inCells } from "./grid.js";

// How each elf's traits drift with what happens to it (src/crew/learning/). Drifts are added to its personality, never past `room`.
export const LEARNING = {
  room: { weights: 0.9, helpful: 0.35, guard: 0.5, asks: 0.6 },   // how far each trait may drift from the personality (weights: each one)
  forgetHalfLife: 240,         // seconds for a learned drift to halve back toward the elf's own nature
  rebrokenWindow: 25,          // seconds: a gap the hand breaks again this soon after it was repaired hurts
  rebrokenRadius: inCells(30), // cells between the repair and the new break
  rebroken: { danger: -0.3, guard: 0.15 },   // the elf whose work was broken again: warier of the hand, keener to guard
  helped: { helpful: 0.08, asks: 0.1 },      // ladder held, sand brought: helps more itself, and asks more readily
  unanswered: { asks: -0.2 },                // nobody came: relies less on the others
  longTripShare: 0.3,          // a trip longer than this share of the grid's width counts as long
  longTrip: { distance: -0.12 },             // after a long walk: dislikes far gaps a bit more
  repairsRemembered: 6,        // recent repairs each elf keeps in mind
};
// debug view: drifts smaller than this share of the room are not drawn
export const LEARNING_SHOWN_ABOVE = 0.04;

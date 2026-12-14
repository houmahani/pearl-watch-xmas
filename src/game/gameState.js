import { GAME } from "../config/game.js";

// Where the run is: the opening card, playing, the tree falling, fallen (the card), or won; held: seconds the tree has stood this run, nightHeld: this night.
export const game = { phase: "arrival", held: 0, nightHeld: 0, fellAt: 0, wonAt: 0, best: Number(localStorage.getItem(GAME.bestKey)) || 0, combo: 0, bestCombo: 0, rush: false };

// the furthest night reached (its index + 1), kept in the browser
export function keepBest(nightsReached) {
  if (nightsReached <= game.best) return false;
  game.best = nightsReached;
  localStorage.setItem(GAME.bestKey, String(nightsReached));
  return true;
}
if (import.meta.env.DEV) window.game = game;   // debug: the run

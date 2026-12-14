import { GAME } from "../config/game.js";
import { chapter } from "./chapter.js";

const bestKey = `${GAME.bestKey}-${chapter.night}`;
// Where the run is: the chapter's card, playing, the tree falling, or fallen (the card with the time held); held: seconds the tree has stood this run.
export const game = { phase: "card", held: 0, fellAt: 0, wonAt: 0, best: Number(localStorage.getItem(bestKey)) || 0, combo: 0, bestCombo: 0 };

export function keepBest() {
  if (game.held <= game.best) return false;
  game.best = game.held;
  localStorage.setItem(bestKey, String(Math.round(game.best)));
  return true;
}
export const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
if (import.meta.env.DEV) window.game = game;   // debug: the run

import { game } from "./gameState.js";

// The streak of saves in a row: it grows with each save, and drops to nothing when a thief gets away.
export function addSave() { game.combo += 1; game.bestCombo = Math.max(game.bestCombo, game.combo); }
export function loseStreak() { game.combo = 0; }

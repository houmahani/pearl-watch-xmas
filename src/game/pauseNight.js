import { game } from "./gameState.js";
import { magpies } from "../threats/magpie/magpies.js";
import { projectiles } from "../threats/projectiles/projectiles.js";

const nowSeconds = () => performance.now() / 1000;
let pausedAt = null;

// A choice in the middle of the night: everything holds still (the clock, the thieves in the air) until it is made.
export function pauseNight() {
  if (game.phase !== "playing") return false;
  game.phase = "paused";
  pausedAt = nowSeconds();
  return true;
}
// back to it: every thief's clock moves on by the time spent choosing, so none jumps ahead
export function resumeNight() {
  const held = nowSeconds() - pausedAt;
  for (const magpie of magpies) magpie.stageStart += held;
  for (const projectile of projectiles) projectile.startedAt += held;
  game.phase = "playing";
  pausedAt = null;
}
export const isNightPaused = () => game.phase === "paused";

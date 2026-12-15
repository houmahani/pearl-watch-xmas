import { WONDERS } from "../config/wonders.js";
import { game } from "../game/gameState.js";
import { geeseFlying, startGeese } from "./geese.js";

const PASSING = WONDERS.geese.passing;
const between = ([low, high]) => low + Math.random() * (high - low);
const state = { nextAt: null };

// Now and then, at no set moment, a flight of geese passes over the night.
export function stepPassingGeese(seconds) {
  if (game.phase !== "playing") return;
  state.nextAt ??= seconds + between(PASSING.firstAfter);
  if (seconds < state.nextAt || geeseFlying()) return;
  startGeese(seconds, { quiet: true });
  state.nextAt = seconds + between(PASSING.every);
}

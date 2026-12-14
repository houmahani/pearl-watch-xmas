import { GAME } from "../config/game.js";
import { currentNight } from "./chapter.js";
import { game } from "./gameState.js";
import { health } from "./treeHealth.js";

const hud = document.getElementById("hud");
const night = hud.querySelector(".hud-night"), time = hud.querySelector(".hud-time"), combo = hud.querySelector(".hud-combo");
const fill = hud.querySelector(".hud-gauge-fill");
hud.querySelector(".hud-gauge-limit").style.left = `${GAME.fallBelow * 100}%`;
const shown = { night: "", time: "", combo: "" };
const setText = (element, key, text) => { if (shown[key] !== text) element.textContent = shown[key] = text; };

// The date, a moon filling up to midnight, how much tree stands (warning near the fall), and the streak of saves.
export function drawHud() {
  hud.hidden = game.phase === "card" || game.phase === "try";
  setText(night, "night", `${currentNight().date} Dec`);
  setText(time, "time", `${Math.max(0, Math.ceil(GAME.nightSeconds - game.nightHeld))}s`);
  setText(combo, "combo", game.combo >= 2 ? `×${game.combo}` : "");
  fill.style.transform = `scaleX(${Math.max(0, health.value)})`;
  hud.classList.toggle("warning", health.value < GAME.warnBelow);
}

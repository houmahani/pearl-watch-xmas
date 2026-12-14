import { GAME } from "../config/game.js";
import { chapter } from "./chapter.js";
import { formatTime, game } from "./gameState.js";
import { health } from "./treeHealth.js";

const hud = document.getElementById("hud");
const night = hud.querySelector(".hud-night"), time = hud.querySelector(".hud-time"), combo = hud.querySelector(".hud-combo");
const fill = hud.querySelector(".hud-gauge-fill");
hud.querySelector(".hud-gauge-limit").style.left = `${GAME.fallBelow * 100}%`;
night.textContent = `Night ${chapter.night}`;
const shown = { time: "", combo: "" };

// The night, the time the tree has stood, how much of it stands (warning near the fall), and the streak of saves.
export function drawHud() {
  hud.hidden = game.phase === "card";
  const timeText = formatTime(game.held);
  if (timeText !== shown.time) time.textContent = shown.time = timeText;
  const comboText = game.combo >= 2 ? `×${game.combo}` : "";
  if (comboText !== shown.combo) combo.textContent = shown.combo = comboText;
  fill.style.transform = `scaleX(${Math.max(0, health.value)})`;
  hud.classList.toggle("warning", health.value < GAME.warnBelow);
}

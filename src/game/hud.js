import { GAME } from "../config/game.js";
import { EXPERIENCE } from "../config/experience.js";
import { currentNight, run } from "./chapter.js";
import { game } from "./gameState.js";
import { health } from "./treeHealth.js";
import { pearls, pearlScore } from "../pearls/pearls.js";

const hud = document.getElementById("hud");
const find = (name) => hud.querySelector(`.hud-${name}`);
const night = find("night"), combo = find("combo"), count = find("count"), pearlRow = find("pearls"), fill = find("gauge-fill");
find("gauge-limit").style.left = `${GAME.fallBelow * 100}%`;
find("tree").hidden = !EXPERIENCE.treeBreaks;   // no gauge when nothing breaks the tree
const shown = {};
const setText = (element, key, text) => { if (shown[key] !== text) element.textContent = shown[key] = text; };

// one small mark per pearl brought tonight, filled from the left: those on the tree, then empty rings for those waiting, then the stolen ones crossed out
const PEARL_MARKS = { hung: "●", lost: "✕" };
const MARK_ORDER = { hung: 0, lost: 2 };
const markOrder = (state) => MARK_ORDER[state] ?? 1;
function drawPearlRow() {
  const states = pearls.filter((pearl) => pearl.night === run.nightIndex && pearl.state !== "later").map((pearl) => pearl.state);
  const marks = states.sort((first, second) => markOrder(first) - markOrder(second)).map((state) => PEARL_MARKS[state] ?? "○").join(" ");
  setText(pearlRow, "pearls", marks);
}

// A small paper card top left: today's date (no countdown: the sky tells the time), the goal with its pearls, how much tree stands, and the streak of saves.
export function drawHud() {
  hud.hidden = game.phase === "card" || game.phase === "try" || game.phase === "arrival" || game.phase === "renewing";   // back only once the tree stands in daylight   // stays up while the night is paused for a choice
  setText(night, "night", `${currentNight().date} December`);
  const score = pearlScore();
  setText(count, "count", `${score.kept}/${score.brought}`);
  drawPearlRow();
  setText(combo, "combo", game.combo >= 2 ? `×${game.combo}` : "");
  fill.style.transform = `scaleX(${Math.max(0, health.value)})`;
  hud.classList.toggle("warning", health.value < GAME.warnBelow);
  hud.classList.toggle("rush", game.rush);
}

import { GAME } from "../config/game.js";
import { EXPERIENCE } from "../config/experience.js";
import { currentNight, run, nightLength } from "./chapter.js";
import { game } from "./gameState.js";
import { health } from "./treeHealth.js";
import { pearls, pearlScore } from "../pearls/pearls.js";

const hud = document.getElementById("hud");
const find = (name) => hud.querySelector(`.hud-${name}`);
const night = find("night"), time = find("time"), combo = find("combo"), count = find("count"), pearlRow = find("pearls"), fill = find("gauge-fill");
find("gauge-limit").style.left = `${GAME.fallBelow * 100}%`;
find("tree").hidden = !EXPERIENCE.treeBreaks;   // no gauge when nothing breaks the tree
const shown = {};
const setText = (element, key, text) => { if (shown[key] !== text) element.textContent = shown[key] = text; };

// one small mark per pearl brought tonight: filled on the tree, crossed out if stolen, an empty ring while it waits
const PEARL_MARKS = { hung: "●", lost: "✕" };
function drawPearlRow() {
  const marks = pearls.filter((pearl) => pearl.night === run.nightIndex && pearl.state !== "later").map((pearl) => PEARL_MARKS[pearl.state] ?? "○").join(" ");
  setText(pearlRow, "pearls", marks);
}

// A small paper card top left: today's date and the time to midnight, the goal with its pearls, how much tree stands, and the streak of saves.
export function drawHud() {
  hud.hidden = game.phase === "card" || game.phase === "try" || game.phase === "arrival";   // stays up while the night is paused for a choice
  setText(night, "night", `${currentNight().date} December`);
  const left = Math.max(0, Math.ceil(nightLength() - game.nightHeld));
  setText(time, "time", `${left}s to midnight`);
  const score = pearlScore();
  setText(count, "count", `${score.kept}/${score.brought}`);
  drawPearlRow();
  setText(combo, "combo", game.combo >= 2 ? `×${game.combo}` : "");
  fill.style.transform = `scaleX(${Math.max(0, health.value)})`;
  hud.classList.toggle("warning", health.value < GAME.warnBelow);
  hud.classList.toggle("rush", game.rush);
}

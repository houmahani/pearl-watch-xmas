import { chapter } from "./chapter.js";
import { formatTime, game } from "./gameState.js";

const card = document.getElementById("card");
const parts = Object.fromEntries(["kicker", "title", "line", "button"].map((name) => [name, card.querySelector(`.card-${name}`)]));
let onPress = null;
parts.button.addEventListener("click", () => { card.hidden = true; onPress?.(); });

function showCard({ kicker, title, line, button }, then) {
  Object.assign(parts.kicker, { textContent: kicker });
  Object.assign(parts.title, { textContent: title });
  Object.assign(parts.line, { textContent: line });
  Object.assign(parts.button, { textContent: button });
  onPress = then;
  card.hidden = false;
}

// Tonight's chapter, before the run.
export function showChapterCard(then) {
  showCard({ kicker: `Night ${chapter.night} · ${16 + chapter.night} December`, title: chapter.title, line: chapter.line, button: "Protect the tree" }, then);
}

// Midnight: the tree held, the star is up; how many pearls the magpies left.
export function showWinCard(pearlsKept, pearlsAll, then) {
  showCard({ kicker: "Midnight", title: `Night ${chapter.night} is won`, line: `The tree held, with ${pearlsKept} of its ${pearlsAll} pearls. Come back tomorrow for night ${chapter.night + 1}.`, button: "Play again" }, then);
}

// The tree fell: how long it stood, the best so far, and again.
export function showFallCard(isBest, then) {
  const line = isBest ? `A new best. The elves will remember this night.` : `Your best: ${formatTime(game.best)}.`;
  showCard({ kicker: "The tree fell", title: `You held it ${formatTime(game.held)}`, line, button: "Try again" }, then);
}

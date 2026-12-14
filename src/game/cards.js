import { NIGHTS } from "../data/chapters.js";
import { currentNight } from "./chapter.js";
import { game } from "./gameState.js";

const card = document.getElementById("card");
const parts = Object.fromEntries(["kicker", "title", "line", "button"].map((name) => [name, card.querySelector(`.card-${name}`)]));
let onPress = null;
parts.button.addEventListener("click", () => { card.hidden = true; onPress?.(); });

function showCard({ kicker, title, line, button }, then) {
  parts.kicker.textContent = kicker;
  parts.title.textContent = title;
  parts.line.textContent = line;
  parts.button.textContent = button;
  onPress = then;
  card.hidden = false;
}

// Before the run: the whole game in one line.
export function showOpeningCard(then) {
  showCard({ kicker: `${NIGHTS.length} nights to Christmas`, title: "Protect the tree", line: "The elves are decorating their tree. Keep it standing until Christmas Eve, and the star goes up.", button: "Begin" }, then);
}

// The tree fell: on which night, the best so far, and again from the first.
export function showFallCard(isBest, then) {
  const night = currentNight();
  const line = isBest ? "Your furthest yet. The elves will remember." : `Your best: ${NIGHTS[game.best - 1]?.date ?? NIGHTS[0].date} December.`;
  showCard({ kicker: "The tree fell", title: `on the night of ${night.date} December`, line, button: "Try again" }, then);
}

const RECAP_LINES = [
  ["magpieChased", "magpies chased off", "magpie chased off"],
  ["pearlStolen", "pearls stolen", "pearl stolen"],
  ["magpiePecked", "pecks at the tree", "peck at the tree"],
  ["snowShaken", "branches shaken free", "branch shaken free"],
  ["snowSlid", "snow slides", "snow slide"],
  ["flockTurned", "flocks turned away", "flock turned away"],
];
// Midnight between two nights: what happened tonight, then on to the next.
export function showRecapCard(tally, standing, nextDate, then) {
  const counts = RECAP_LINES.filter(([name]) => tally[name]).map(([name, many, one]) => `${tally[name]} ${tally[name] === 1 ? one : many}`);
  const line = [...counts, `${Math.round(standing * 100)}% of the tree standing`].join(" · ");
  showCard({ kicker: "Midnight", title: `${currentNight().date} December held`, line, button: `On to ${nextDate} December` }, then);
}

// Christmas Eve held: the star is up; how many pearls the thieves left.
export function showWinCard(pearlsKept, pearlsAll, then) {
  showCard({ kicker: "Midnight, Christmas Eve", title: "The tree held", line: `Every night, with ${pearlsKept} of its ${pearlsAll} pearls. The elves thank you.`, button: "Play again" }, then);
}

import { NIGHTS } from "../data/chapters.js";
import { currentNight } from "./chapter.js";
import { game } from "./gameState.js";

const card = document.getElementById("card");
const parts = Object.fromEntries(["kicker", "title", "line", "button"].map((name) => [name, card.querySelector(`.card-${name}`)]));
const IGNORE_SECONDS = 1;   // a card ignores presses this long after it shows: a tap meant for a magpie at midnight must not skip the recap
let onPress = null, shownAt = 0;
parts.button.addEventListener("click", () => {
  if (performance.now() / 1000 - shownAt < IGNORE_SECONDS) return;
  card.hidden = true;
  onPress?.();
});

function showCard({ kicker, title, line, button }, then) {
  parts.kicker.textContent = kicker;
  parts.title.textContent = title;
  parts.line.textContent = line;
  parts.button.textContent = button;
  onPress = then;
  shownAt = performance.now() / 1000;
  card.hidden = false;
}

// Before the run: the whole game in one line.
export function showOpeningCard(then) {
  showCard({ kicker: `${NIGHTS.length} nights to Christmas`, title: "Protect the tree", line: "The elves are decorating their tree. Keep it standing until Christmas Eve, and the star goes up.", button: "Begin" }, then);
}

// The tree fell: on which night, the best so far, and again from the first.
export function showFallCard(score, isBest, then) {
  const night = currentNight();
  const best = isBest ? "Your furthest yet." : `Your best: ${NIGHTS[game.best - 1]?.date ?? NIGHTS[0].date} December.`;
  showCard({ kicker: `The tree fell on ${night.date} December`, title: `${score.kept} of ${score.brought} pearls were saved`, line: best, button: "Try again" }, then);
}

const RECAP_LINES = [
  ["magpieChased", "magpies chased off", "magpie chased off"],
  ["pearlStolen", "pearls stolen", "pearl stolen"],
  ["magpiePecked", "pecks at the tree", "peck at the tree"],
  ["flockTurned", "flocks turned away", "flock turned away"],
];
// Midnight between two nights: what happened tonight, then on to the next.
export function showRecapCard(tally, score, nextDate, then) {
  const counts = RECAP_LINES.filter(([name]) => tally[name]).map(([name, many, one]) => `${tally[name]} ${tally[name] === 1 ? one : many}`);
  showCard({ kicker: `${currentNight().date} December, midnight`, title: `${score.kept} of ${score.brought} pearls on the tree`, line: counts.join(" · ") || "Not a single one lost.", button: `On to ${nextDate} December` }, then);
}

// Christmas Eve held: the star is up; the score is the pearls the thieves left.
export function showWinCard(score, then) {
  showCard({ kicker: "Midnight, Christmas Eve · the tree held", title: `${score.kept} of ${score.brought} pearls`, line: "The star is up. The elves thank you.", button: "Play again" }, then);
}

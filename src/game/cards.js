import { NIGHTS } from "../data/chapters.js";
import { currentNight } from "./chapter.js";
import { game } from "./gameState.js";
import { drawPostmark, drawWobblyFrame } from "../helpers/handDrawn.js";
import { buildWarmthChoice } from "../warmth/warmthChoice.js";

const card = document.getElementById("card");
const parts = Object.fromEntries(["kicker", "title", "line", "rules", "extra", "button", "frame", "stamp"].map((name) => [name, card.querySelector(`.card-${name}`)]));
const buttonLabel = card.querySelector(".button-label"), buttonFrame = card.querySelector(".button-frame");
const IGNORE_SECONDS = 1;   // a card ignores presses this long after it shows: a tap meant for a magpie at midnight must not skip the recap
let onPress = null, shownAt = 0, frameSeed = 1;
parts.button.addEventListener("click", () => {
  if (performance.now() / 1000 - shownAt < IGNORE_SECONDS) return;
  card.hidden = true;
  onPress?.();
});

// A paper card, its border drawn by hand (dotted, with a postmark, for the midnight recap: the back of a postcard).
function showCard({ kicker, title, line = "", rules = [], button, postcard = null, extra = null }, then) {
  parts.kicker.textContent = kicker;
  parts.title.textContent = title;
  parts.line.textContent = line;
  parts.line.hidden = !line;
  parts.rules.replaceChildren(...rules.map((rule) => Object.assign(document.createElement("li"), { textContent: rule })));
  parts.rules.hidden = rules.length === 0;
  parts.extra.replaceChildren();
  parts.extra.hidden = !extra;
  buttonLabel.textContent = button;
  parts.stamp.hidden = !postcard;
  if (postcard) drawPostmark(parts.stamp, "MIDNIGHT", postcard);
  const answer = extra?.(parts.extra);
  onPress = () => then(answer?.());
  shownAt = performance.now() / 1000;
  card.hidden = false;
  frameSeed += 1;
  requestAnimationFrame(() => {
    drawWobblyFrame(parts.frame, { inset: 14, radius: 16, dotted: Boolean(postcard), seed: frameSeed * 31 });
    drawWobblyFrame(buttonFrame, { inset: 3, radius: 20, seed: frameSeed * 57, width: 1.6 });
  });
}

// Before the run: the whole game in one line.
export function showOpeningCard(then) {
  showCard({
    kicker: `${NIGHTS[0].date} to ${NIGHTS.at(-1).date} December`,
    title: "Keep the pearls on the tree",
    rules: [
      "Every day the elves hang glowing pearls on their tree.",
      "Magpies come to steal them: tap a magpie to chase it off.",
      "Hold until midnight, night after night, until Christmas.",
      "If too much of the tree falls, it's over.",
    ],
    button: "Begin",
  }, then);
}

const RECAP_LINES = [
  ["magpieChased", "magpies chased off", "magpie chased off"],
  ["magpiePecked", "pecks at the tree", "peck at the tree"],
  ["flockTurned", "flocks turned away", "flock turned away"],
];
// Midnight between two nights: what happened tonight, then on to the next.
export function showRecapCard(tally, score, nextDate, then) {
  const counts = RECAP_LINES.filter(([name]) => tally[name]).map(([name, many, one]) => `${tally[name]} ${tally[name] === 1 ? one : many}`);
  const stolen = score.lost ? `${score.lost} ${score.lost === 1 ? "pearl" : "pearls"} stolen for good` : "Not a single pearl stolen";
  const waiting = score.brought - score.kept - score.lost;
  const line = [stolen, waiting ? `${waiting} still to hang` : null, ...counts].filter(Boolean).join(" · ");
  showCard({ kicker: `${currentNight().date} December`, title: `${score.brought - score.lost} of ${score.brought} pearls saved`, line, button: "Good night", postcard: `${currentNight().date} DEC`, extra: buildWarmthChoice }, then);
}

// The tree fell: on which night, the pearls saved, the best so far, and again from the first.
export function showFallCard(score, isBest, then) {
  const night = currentNight();
  const best = isBest ? "Your furthest yet." : `Your best: ${NIGHTS[game.best - 1]?.date ?? NIGHTS[0].date} December.`;
  showCard({ kicker: `The tree fell on ${night.date} December`, title: `${score.kept} of ${score.brought} pearls saved`, line: best, button: "Try again" }, then);
}

// Christmas Eve held: the star is up; the score is the pearls the thieves left.
export function showWinCard(score, then) {
  showCard({ kicker: "Christmas Eve · the tree held", title: `${score.kept} of ${score.brought} pearls`, line: "The star is up. The elves thank you.", button: "Play again", postcard: "24 DEC" }, then);
}

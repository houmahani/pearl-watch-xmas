import { currentNight } from "./chapter.js";
import { drawPostmark, drawWobblyFrame } from "../helpers/handDrawn.js";
import { buildWarmthChoice } from "../warmth/warmthChoice.js";
import { letterTonight } from "../warmth/letters.js";
import { buildPhoto, photoTonight } from "../bonding/photo.js";
import { buildMeetTheFour } from "../warmth/meetTheFour.js";
import { buildMagpieLesson } from "../intro/magpieLesson.js";
import { VERDICTS } from "../data/verdicts.js";
import { verdictLabel } from "../visitor/visitorBelief.js";

const elvesWord = () => VERDICTS[verdictLabel()]?.[0] ?? "";   // what the elves made of you tonight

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
// postcard: the postmark's words, round its top and its bottom
// choices: [{ label, pick }] in place of the one button, each a way out of the card
function showCard({ kicker, title, line = "", rules = [], button = "", postcard = null, extra = null, choices = null }, then = () => {}) {
  parts.kicker.textContent = kicker;
  parts.title.textContent = title;
  parts.line.textContent = line;
  parts.line.hidden = !line;
  parts.rules.replaceChildren(...rules.map((rule) => Object.assign(document.createElement("li"), { textContent: rule })));
  parts.rules.hidden = rules.length === 0;
  parts.extra.replaceChildren();
  parts.extra.hidden = !extra && !choices;
  parts.button.hidden = Boolean(choices);
  buttonLabel.textContent = button;
  parts.stamp.hidden = !postcard;
  if (postcard) drawPostmark(parts.stamp, postcard.top, postcard.bottom);
  const answer = extra?.(parts.extra);
  if (choices) parts.extra.append(buildChoices(choices));
  onPress = () => then(answer?.());
  shownAt = performance.now() / 1000;
  card.hidden = false;
  frameSeed += 1;
  requestAnimationFrame(() => {
    drawWobblyFrame(parts.frame, { inset: 30, radius: 6, dotted: true, seed: frameSeed * 31 });
    drawWobblyFrame(buttonFrame, { inset: 3, radius: 20, seed: frameSeed * 57, width: 1.6 });
  });
}

function buildChoices(choices) {
  const row = Object.assign(document.createElement("div"), { className: "card-choices" });
  for (const choice of choices) {
    const button = Object.assign(document.createElement("button"), { className: "card-choice", textContent: choice.label });
    button.addEventListener("click", () => {
      if (performance.now() / 1000 - shownAt < IGNORE_SECONDS) return;
      card.hidden = true;
      choice.pick();
    });
    row.append(button);
  }
  return row;
}
// A card that asks: one of a few ways out (a wish, a deal).
export const showChoiceCard = (content) => showCard(content);

// Before the run: the goal, what to do, and the four you'll do it with (their warmth comes later, at the first midnight).
export function showOpeningCard(then) {
  showCard({
    kicker: "Christmas Eve",
    title: "Dress the tree for Christmas",
    line: "Help the elves hang every pearl.\nTap the magpies before they steal them.",   // \n: a line of its own (white-space: pre-line)
    extra: (container) => { buildMeetTheFour(container); container.prepend(buildMagpieLesson()); },   // try a tap on a magpie, then meet the four
    button: "Begin",
    postcard: { top: "CHRISTMAS", bottom: "2026" },
  }, then);
}

const RECAP_LINES = [
  ["magpieChased", "magpies chased off", "magpie chased off"],
  ["magpiePecked", "pecks at the tree", "peck at the tree"],
  ["flockTurned", "flocks turned away", "flock turned away"],
];
// the midnight card's heart: the photo (the first night, and the night after one leaves), a letter from one who left, then who sleeps warm
function buildMidnight(container) {
  const chosen = buildWarmthChoice(container);
  const letter = letterTonight();
  if (letter) container.prepend(letter);
  if (photoTonight()) container.prepend(buildPhoto());
  return chosen;
}

// Midnight between two nights: what happened tonight, then on to the next.
export function showRecapCard(tally, score, nextDate, then) {
  const counts = RECAP_LINES.filter(([name]) => tally[name]).map(([name, many, one]) => `${tally[name]} ${tally[name] === 1 ? one : many}`);
  const stolen = score.lost ? `${score.lost} ${score.lost === 1 ? "pearl" : "pearls"} stolen for good` : "Not a single pearl stolen";
  const waiting = score.brought - score.kept - score.lost;
  const line = [stolen, waiting ? `${waiting} still to hang` : null, ...counts].filter(Boolean).join(" · ");
  showCard({ kicker: `${currentNight().date} December`, title: `${score.brought - score.lost} of ${score.brought} pearls saved`, line, button: "Good night", postcard: { top: `${currentNight().date} DECEMBER`, bottom: "MIDNIGHT" }, extra: buildMidnight }, then);
}

// The tree fell: on which night, the pearls saved, the best so far, and again from the first.
export function showFallCard(score, isBest, then) {
  showCard({ kicker: "The tree fell apart", title: `${score.kept} of ${score.brought} pearls saved`, line: `The elves will build it again. ${elvesWord()}`, button: "Try again" }, then);
}

// Midnight with too few pearls: no star tonight
export function showLostCard(score, then) {
  showCard({ kicker: "Christmas Eve · midnight", title: `Only ${score.kept} of ${score.brought} pearls`, line: `Not enough light for the star. The elves are heartbroken. ${elvesWord()}`, button: "Try again" }, then);
}

// Christmas Eve held: the star is up; the score is the pearls the thieves left, and the elves' word on it.
export function showWinCard(score, then) {
  const line = score.kept === score.brought ? "Every pearl saved. The elves thank you."
    : `The star is up, and ${score.kept} ${score.kept === 1 ? "pearl shines" : "pearls shine"} with it.`;
  showCard({ kicker: "Christmas Eve · midnight", title: `${score.kept} of ${score.brought} pearls saved`, line: `${line} ${elvesWord()}`, button: "Play again", postcard: { top: "MERRY", bottom: "CHRISTMAS" } }, then);
}

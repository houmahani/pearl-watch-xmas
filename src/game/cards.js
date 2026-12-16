import { currentNight } from "./chapter.js";
import { playWithParticles } from "./playWithParticles.js";
import { GAME } from "../config/game.js";
import { drawPostmark, drawWobblyFrame } from "../helpers/handDrawn.js";
import { buildWarmthChoice } from "../warmth/warmthChoice.js";
import { letterTonight } from "../warmth/letters.js";
import { buildPhoto, photoTonight } from "../bonding/photo.js";
import { buildMagpieLesson } from "../intro/magpieLesson.js";
import { VERDICTS } from "../data/verdicts.js";
import { verdictLabel } from "../visitor/visitorBelief.js";

const OPENING_RULE = `Keep <strong>at least ${GAME.starNeeds} pearls</strong> on the tree\ntill <strong>midnight</strong> to light the star.`;   // the magpie above already shows the tap and the theft; bold leads the eye
const elvesWord = () => VERDICTS[verdictLabel()]?.[0] ?? "";   // what the elves made of you tonight

const card = document.getElementById("card");
const parts = Object.fromEntries(["kicker", "title", "line", "rules", "extra", "button", "frame", "stamp", "credits"].map((name) => [name, card.querySelector(`.card-${name}`)]));
const buttonLabel = card.querySelector(".button-label"), buttonFrame = card.querySelector(".button-frame"), deviceNote = card.querySelector(".card-device-note");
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
// credits: who made it, under the button (the end cards); deviceNote: "best on a computer", shown on touch screens only (the opening card)
function showCard({ kicker, title, line = "", rules = [], button = "", postcard = null, extra = null, choices = null, credits = false, deviceNote: showDeviceNote = false }, then = () => {}) {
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
  parts.credits.hidden = !credits;
  deviceNote.hidden = !showDeviceNote;
  if (postcard) drawPostmark(parts.stamp, postcard.top, postcard.bottom);
  const answer = extra?.(parts.extra);
  if (choices) parts.extra.append(buildChoices(choices));
  onPress = () => then(answer?.());
  shownAt = performance.now() / 1000;
  card.hidden = false;
  frameSeed += 1;
  requestAnimationFrame(() => {
    drawWobblyFrame(parts.frame, { inset: 30, radius: 6, dotted: true, seed: frameSeed * 31 });
    drawWobblyFrame(buttonFrame, { inset: 3, radius: 20, seed: frameSeed * 57, width: 1.6, filled: true });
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

// Before the run, read at a glance: the goal, a magpie to try a tap on (left alone it steals the pearl), then the goal in two short lines.
export function showOpeningCard(then) {
  showCard({
    kicker: "Christmas Eve",
    title: "Dress the tree\nfor Christmas",   // \n: a line of its own (white-space: pre-line)
    extra: (container) => container.append(buildMagpieLesson(), Object.assign(document.createElement("p"), { className: "card-line card-goal", innerHTML: OPENING_RULE })),
    button: "Begin",
    deviceNote: true,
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

// Midnight with too few pearls: the star sputtered out; the way to the finale
export function showLostCard(score, then) {
  if (score.kept === 0 && score.lost > 0) { showCard({ kicker: "Christmas Eve", title: "Every pearl stolen", line: "The magpies took them all. No light for the star tonight.", button: "Try again", credits: true }, then); return; }
  showCard({ kicker: "Christmas Eve · midnight", title: `Only ${score.kept} ${score.kept === 1 ? "pearl" : "pearls"}`, line: `The star needs at least ${GAME.starNeeds} to light up.`, button: "Try again to see the finale", credits: true }, then);
}

// Christmas Eve held: the star is up; the score is the pearls the thieves left, and the elves' word on it.
export function showWinCard(score, then) {
  const line = score.kept === score.brought ? "Every pearl saved. The elves thank you."
    : `The star is up, and ${score.kept} ${score.kept === 1 ? "pearl shines" : "pearls shine"} with it.`;
  const choices = [{ label: "Play again", pick: then }, { label: "Play with the particles", pick: () => playWithParticles(then) }];   // the second: the burst cloud is ours to stir first
  showCard({ kicker: "Christmas Eve · midnight", title: `${score.kept} of ${score.brought} pearls saved`, line, postcard: { top: "MERRY", bottom: "CHRISTMAS" }, choices, credits: true });
}

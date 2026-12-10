import { CHARACTERS } from "../data/characters.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";
import { castState } from "./castState.js";
import { createElfCanvas, drawElvesOn } from "./elfCanvas.js";
import { playPose, signaturePoseAt } from "./playPose.js";
import { drawTraits } from "./drawTraits.js";

const GROUND_SHARE = 0.86;   // where the ground line sits, down the card's canvas
const cards = [];

// One card per character: its elf playing, who it is, its numbers.
export function buildCards(cardsElement) {
  for (const character of CHARACTERS) {
    const card = document.createElement("article");
    card.className = "card";
    const { width, height } = CHARACTERS_PAGE.cardSize;
    const canvas = createElfCanvas(width, height, "card-stage");
    card.innerHTML = `<h3>${character.title}</h3><p class="line">${character.line}</p>`;
    card.prepend(canvas);
    const poseLabel = document.createElement("div");
    poseLabel.className = "pose-label";
    const startle = document.createElement("button");
    startle.textContent = "startle";
    startle.addEventListener("click", () => { castState.startledAt[character.personality] = performance.now() / 1000; });
    const traitsElement = document.createElement("div");
    traitsElement.className = "traits";
    card.append(poseLabel, startle, traitsElement);
    cardsElement.append(card);
    cards.push({ character, canvas, poseLabel, traitsElement });
  }
  refreshTraits();
}
export function refreshTraits() {
  for (const card of cards) drawTraits(card.traitsElement, card.character.personality);
}
export function drawCards(seconds) {
  const { width, height } = CHARACTERS_PAGE.cardSize;
  for (const card of cards) {
    const poseName = castState.pickedPose ?? signaturePoseAt(card.character, seconds);
    card.poseLabel.textContent = poseName;
    const startledAt = castState.startledAt[card.character.personality];
    const sinceStartle = startledAt === undefined ? Infinity : seconds - startledAt;
    const surprise = Math.max(0, 1 - sinceStartle / CHARACTERS_PAGE.startleSeconds);
    drawElvesOn(card.canvas, CHARACTERS_PAGE.cardElfScale, () => {
      playPose(width / 2, height * GROUND_SHARE, poseName, seconds, { surprise, reaction: card.character.personality });
    });
  }
}

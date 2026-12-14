import { CHARACTERS } from "../data/characters.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";
import { castState } from "./castState.js";
import { createElfCanvas, drawElvesOn } from "../draw/elfCanvas.js";
import { playPose, signaturePoseAt } from "./playPose.js";
import { drawTraits } from "./drawTraits.js";
import { gaspEnvelope } from "../elf/gasp.js";
import { reactToHand } from "../visitor/handOnElf.js";
import { emotionOfHandPose } from "../config/elfEmotions.js";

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
    cards.push({ character, canvas, poseLabel, traitsElement, tickle: {} });
  }
  refreshTraits();
}
export function refreshTraits() {
  for (const card of cards) drawTraits(card.traitsElement, card.character.personality);
}
export function drawCards(seconds) {
  const { width, height } = CHARACTERS_PAGE.cardSize;
  for (const card of cards) {
    const feet = { x: width / 2, y: height * GROUND_SHARE };
    const canvasBox = card.canvas.getBoundingClientRect();
    const point = castState.pointer && { x: castState.pointer.x - canvasBox.left, y: castState.pointer.y - canvasBox.top };
    const handPose = reactToHand(card.tickle, card.character.personality, feet, CHARACTERS_PAGE.cardElfScale, point, seconds);
    const layered = handPose && castState.pickedPose;   // a picked pose keeps playing, the reaction shows on its head
    const poseName = layered ? castState.pickedPose : handPose?.name ?? castState.pickedPose ?? signaturePoseAt(card.character, seconds);
    card.poseLabel.textContent = poseName;
    const startledAt = castState.startledAt[card.character.personality];
    const sinceStartle = startledAt === undefined ? Infinity : seconds - startledAt;
    const surprise = gaspEnvelope(sinceStartle);
    drawElvesOn(card.canvas, CHARACTERS_PAGE.cardElfScale, () => {
      playPose(feet.x, feet.y, poseName, layered ? seconds : handPose?.seconds ?? seconds, {
        surprise, reaction: card.character.personality, facingUs: Boolean(handPose) && !layered, emotion: layered ? emotionOfHandPose(handPose.name) : null,
      });
    });
  }
}

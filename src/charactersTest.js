import "./styles/characters.scss";
import { castState } from "./charactersTest/castState.js";
import { buildCards, drawCards, refreshTraits } from "./charactersTest/buildCards.js";
import { buildPoseSheet, drawPoseSheet } from "./charactersTest/buildPoseSheet.js";
import { drawLineup } from "./charactersTest/drawLineup.js";
import { buildTuning } from "./charactersTest/tuneCast.js";

// The characters page: the crew laid out, to work on who they are and how they look.
buildCards(document.getElementById("cards"));
buildPoseSheet(document.getElementById("poses"));
buildTuning(refreshTraits);
addEventListener("pointermove", (event) => { castState.pointer = { x: event.clientX, y: event.clientY }; });

const lineupCanvas = document.getElementById("lineup");
function drawFrame(milliseconds) {
  const seconds = milliseconds / 1000;
  drawLineup(lineupCanvas, seconds);
  drawCards(seconds);
  drawPoseSheet(seconds);
  requestAnimationFrame(drawFrame);
}
requestAnimationFrame(drawFrame);

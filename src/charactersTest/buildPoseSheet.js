import { POSE_NAMES } from "../data/characters.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";
import { castState } from "./castState.js";
import { createElfCanvas, drawElvesOn } from "../draw/elfCanvas.js";
import { playPose } from "./playPose.js";

const GROUND_SHARE = 0.9;
const tiles = [];

// Every pose, one small elf each; clicking one makes all the cards play it.
export function buildPoseSheet(posesElement) {
  for (const poseName of POSE_NAMES) {
    const tile = document.createElement("button");
    tile.className = "pose-tile";
    const { width, height } = CHARACTERS_PAGE.sheetSize;
    const canvas = createElfCanvas(width, height);
    tile.append(canvas, Object.assign(document.createElement("span"), { textContent: poseName }));
    tile.addEventListener("click", () => {
      castState.pickedPose = castState.pickedPose === poseName ? null : poseName;
      for (const other of tiles) other.tile.classList.toggle("picked", other.poseName === castState.pickedPose);
    });
    posesElement.append(tile);
    tiles.push({ tile, canvas, poseName });
  }
}
export function drawPoseSheet(seconds) {
  const { width, height } = CHARACTERS_PAGE.sheetSize;
  for (const { canvas, poseName } of tiles) {
    drawElvesOn(canvas, CHARACTERS_PAGE.sheetElfScale, () => playPose(width / 2, height * GROUND_SHARE, poseName, seconds));
  }
}

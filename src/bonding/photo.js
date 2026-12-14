import { BONDING } from "../config/bonding.js";
import { ELF } from "../config/elf.js";
import { drawElf } from "../elf/drawElf.js";
import { createElfCanvas, drawElvesOn } from "../draw/elfCanvas.js";
import { CHARACTERS } from "../data/characters.js";
import { coreElves, departed } from "../warmth/warmth.js";
import { run } from "../game/chapter.js";
import { NIGHTS } from "../data/chapters.js";
import { playSound } from "../sound/sounds.js";

const PHOTO = BONDING.photo;
const SAY_CHEESE = 0.6;   // seconds into their pose: everyone mid-cheer

// The photo taken the first night: the four in a row, cheering at us. It comes back the night after one leaves, with its place empty.
export const photoTonight = () => run.nightIndex === 0 || departed.some((elf) => elf.leftOnNight === run.nightIndex - 1);

export function buildPhoto() {
  const here = new Set(coreElves().map((elf) => elf.index));
  const frame = Object.assign(document.createElement("figure"), { className: "card-photo" });
  const canvas = createElfCanvas(PHOTO.width, PHOTO.height);
  drawElvesOn(canvas, PHOTO.scale, (canvasContext) => {
    CHARACTERS.forEach((character, index) => {
      const x = PHOTO.width * (index + 0.5) / CHARACTERS.length;
      if (!here.has(index)) {   // its place, empty
        canvasContext.setLineDash([2, 4]);
        canvasContext.strokeStyle = "rgba(46, 58, 166, 0.35)";
        canvasContext.beginPath();
        canvasContext.ellipse(x, PHOTO.height * 0.55, 16, 34, 0, 0, Math.PI * 2);
        canvasContext.stroke();
        canvasContext.setLineDash([]);
        return;
      }
      ELF.facing = 1;
      drawElf(x, PHOTO.height * 0.94, "cheer", SAY_CHEESE + index * 0.2, { reaction: character.personality, mood: "delighted", facingUs: true });
    });
  });
  const caption = Object.assign(document.createElement("figcaption"), { textContent: run.nightIndex === 0 ? `${NIGHTS[0].date} December, all four` : `${NIGHTS[0].date} December` });
  frame.append(canvas, caption);
  if (run.nightIndex === 0) playSound("pop");   // the click of the camera
  return frame;
}

import { INTRO } from "../config/intro.js";
import { INTRO_LINES } from "../data/introLines.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { drawElvesOn } from "../draw/elfCanvas.js";
import { context } from "../draw/overlay.js";
import { drawFeathers, drawOneMagpie } from "../threats/magpie/drawMagpie.js";
import { drawCatchRing } from "../play/drawCatchRing.js";
import { drawHandWord } from "../draw/drawHandWord.js";

const LESSON = INTRO.lesson;
const FLAP_RATE = 7;   // wingbeats per second, as in the scene

// The lesson on its own canvas: the pearl on its branch, the magpie, its ring and the words under it.
export function drawMagpieLesson(canvas, lesson, seconds) {
  drawElvesOn(canvas, 1, () => {
    drawHangingPearl();
    const hovering = lesson.stage === "hover";
    const facing = lesson.stage === "flee" ? -1 : 1;
    drawOneMagpie(lesson.at.x, lesson.at.y, facing, Math.sin(seconds * FLAP_RATE * Math.PI * 2), hovering, LESSON.magpie.size);
    drawFeathers(seconds, lesson.feathers);
    if (hovering) drawCatchRing(lesson.at.x, lesson.at.y, seconds, LESSON.ringPixels);
    const words = lesson.stage === "hover" ? (lesson.shoos ? INTRO_LINES.again : INTRO_LINES.tryIt) : INTRO_LINES.done;
    drawHandWord(words, LESSON.magpie.x, LESSON.wordY, LESSON.wordPixels);
  });
}

function drawHangingPearl() {
  const pearl = LESSON.pearl;
  context.save();
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = 1;
  context.setLineDash([1.5, 3]);
  context.beginPath();
  context.moveTo(pearl.x, pearl.branchTop);
  context.lineTo(pearl.x, pearl.y - pearl.radius);
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = pearl.colour;
  context.beginPath();
  context.arc(pearl.x, pearl.y, pearl.radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

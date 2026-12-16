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
const CARRY_BELOW = 10;   // px under the magpie where the stolen pearl hangs, as in the scene

// The lesson on its own canvas: the pearl on its branch (or in the magpie's beak once stolen), the magpie, its ring and the words under it.
export function drawMagpieLesson(canvas, lesson, seconds) {
  drawElvesOn(canvas, 1, () => {
    if (lesson.stolen) drawPearl(lesson.at.x, lesson.at.y + CARRY_BELOW);
    else if (!lesson.branchEmpty) drawHangingPearl();
    const hovering = lesson.stage === "hover";
    const facing = lesson.stage === "flee" || lesson.stage === "steal" ? -1 : 1;
    drawOneMagpie(lesson.at.x, lesson.at.y, facing, Math.sin(seconds * FLAP_RATE * Math.PI * 2), hovering, LESSON.magpie.size);
    drawFeathers(seconds, lesson.feathers);
    if (hovering) drawCatchRing(lesson.at.x, lesson.at.y, seconds, LESSON.ringPixels);
    const saying = seconds < lesson.saidUntil ? lesson.said : null;   // what just happened stays said a moment
    const words = saying === "stolen" ? INTRO_LINES.stolen : saying === "shooed" ? INTRO_LINES.done : lesson.shoos ? INTRO_LINES.again : INTRO_LINES.tryIt;
    drawHandWord(words, LESSON.width / 2, LESSON.wordY, LESSON.wordPixels);   // centred on the card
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
  context.restore();
  drawPearl(pearl.x, pearl.y);
}

function drawPearl(x, y) {
  const pearl = LESSON.pearl;
  context.save();
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = 1;
  context.fillStyle = pearl.colour;
  context.beginPath();
  context.arc(x, y, pearl.radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

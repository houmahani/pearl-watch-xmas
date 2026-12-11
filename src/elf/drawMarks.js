import { PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawStar, drawTaperedCurve } from "../draw/ink.js";
import { drawWhistle } from "./drawWhistle.js";
import { drawClouds, drawDust, drawHeart, drawQuestion, drawShiver, drawTear, drawThought } from "./drawSymbols.js";
import { drawGrawlix, drawSteam } from "./drawAngerMarks.js";

const BURST_RAYS = [-70, -30, 10];   // degrees from straight ahead, upward
const SPEECH_DOTS = 3;

// Little marks that tell what's going on: the snap of a clap, a speech bubble, stars round a dizzy head, and the symbols (drawSymbols.js).
export function drawMarks(marks, anchors, headCentre, hip, seconds) {
  if (marks.clapAt) {
    const anchor = anchors[marks.clapAt.at];
    drawClapBurst({ x: anchor.x + marks.clapAt.x, y: anchor.y + marks.clapAt.y }, marks.clapAt.strength);
  }
  if (marks.speech) drawSpeech(headCentre, marks.speech, seconds);
  if (marks.dizzy) drawDizzy(headCentre, marks.dizzy, seconds);
  if (marks.whistle) drawWhistle(anchors.mouth, seconds);
  if (marks.notes) drawWhistle({ x: headCentre.x + 2, y: headCentre.y - 8 }, seconds);
  if (marks.question) drawQuestion(headCentre, marks.question);
  if (marks.thought) drawThought(headCentre, marks.thought, seconds);
  if (marks.tear) drawTear(anchors.eye, seconds);
  if (marks.heart) drawHeart(anchors.mouth, marks.heart);
  if (marks.shiver) drawShiver(hip, seconds);
  if (marks.dust) drawDust(seconds);
  if (marks.grawlix) drawGrawlix(headCentre, marks.grawlix, seconds);
  if (marks.clouds) drawClouds(headCentre, seconds);
  if (marks.steam) drawSteam(headCentre, seconds);
}

function drawClapBurst(point, strength) {
  if (strength <= 0) return;
  context.globalAlpha = strength;
  for (const degrees of BURST_RAYS) {
    const angle = (degrees * Math.PI) / 180;
    const start = { x: point.x + Math.cos(angle) * 2, y: point.y + Math.sin(angle) * 2 };
    const end = { x: point.x + Math.cos(angle) * (2 + strength * 2.5), y: point.y + Math.sin(angle) * (2 + strength * 2.5) };
    drawTaperedCurve(start, { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }, end, 0.7);
  }
  context.globalAlpha = 1;
}

function drawSpeech(headCentre, amount, seconds) {
  const centre = { x: headCentre.x + 11, y: headCentre.y - 10 };
  context.globalAlpha = amount;
  context.beginPath();
  context.ellipse(centre.x, centre.y, 5.5, 3.6, 0, 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  context.lineWidth = 0.6;
  context.stroke();
  drawTaperedCurve({ x: centre.x - 3.5, y: centre.y + 2.6 }, { x: centre.x - 5, y: centre.y + 4.5 }, { x: centre.x - 6.5, y: centre.y + 5 }, 0.6);
  const shown = Math.floor(seconds * 3) % (SPEECH_DOTS + 1);
  for (let dotIndex = 0; dotIndex < shown; dotIndex++) drawDot({ x: centre.x - 2.2 + dotIndex * 2.2, y: centre.y }, 0.55);
  context.globalAlpha = 1;
}

function drawDizzy(headCentre, amount, seconds) {
  context.globalAlpha = amount;
  for (let starIndex = 0; starIndex < 3; starIndex++) {
    const angle = seconds * 4 + (starIndex * Math.PI * 2) / 3;
    drawStar({ x: headCentre.x + Math.cos(angle) * 8, y: headCentre.y - 9 + Math.sin(angle) * 2.5 }, 1.3);
  }
  context.globalAlpha = 1;
}

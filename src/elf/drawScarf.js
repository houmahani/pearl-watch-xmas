import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawTaperedCurve } from "../draw/ink.js";

const BAND_WIDTH = 2.6;   // elf units: how thick the knitted band is
const TAIL_WIDTH = 2;

// A knitted scarf in the elf's own colour: a band round the neck and a tail blowing back; shown (0–1) fades it in as the evening turns cold.
export function drawScarf(neck, seconds, colour, shown = 1) {
  if (shown <= 0) return;
  const flutter = Math.sin(seconds * 3) * 0.8;
  const knot = { x: neck.x - 1, y: neck.y + 1 };
  const band = [{ x: neck.x - 3.2, y: neck.y + 0.6 }, { x: neck.x, y: neck.y + 2.4 }, { x: neck.x + 3.2, y: neck.y + 0.6 }];
  const tail = [knot, { x: knot.x - 3, y: knot.y + 2 + flutter }, { x: knot.x - 5, y: knot.y + 5 - flutter }];
  context.save();
  context.globalAlpha *= shown;
  context.lineCap = "round";
  context.strokeStyle = colour ?? PUPPET_PALETTE.paper;
  for (const [points, width] of [[band, BAND_WIDTH], [tail, TAIL_WIDTH]]) {
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    context.quadraticCurveTo(points[1].x, points[1].y, points[2].x, points[2].y);
    context.stroke();
  }
  context.strokeStyle = PUPPET_PALETTE.ink;
  drawTaperedCurve(band[0], { x: band[1].x, y: band[1].y + ELF.lineWidth }, band[2], 0.8);
  drawTaperedCurve(tail[0], tail[1], tail[2], 0.7);
  context.restore();
}

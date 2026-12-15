import { DEFENCE } from "../config/defence.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { ELF_NIGHT } from "../config/evening.js";
import { evening } from "../evening/eveningClock.js";
import { ELF_LOOKS } from "../config/elfLooks.js";
import { context } from "../draw/overlay.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";
import { snowballs } from "./defendPearls.js";

const ARC_PIXELS = 50;
const SNOW_WHITE = "#F8FAFF";

// What an elf has decided, drawn: a dotted line in its own colour from its head to the magpie it is going for; and the snowballs in the air.
export function drawDefence(seconds) {
  for (const elf of crew) {
    if (elf.task !== "defend" || elf.defence.throwAt !== null) continue;
    const headY = elf.y - (ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2) * elfScale(elf);
    const magpie = elf.defence.magpie;
    context.save();
    context.globalAlpha = DEFENCE.thoughtAlpha;
    const night = evening.progress >= ELF_NIGHT.switchAt;
    context.strokeStyle = night ? ELF_LOOKS[elf.personality]?.colour ?? SNOW_WHITE : PUPPET_PALETTE.ink;   // ink on the pale day, its own light at night
    context.lineWidth = 2;
    context.setLineDash(DEFENCE.thoughtDash);
    context.lineDashOffset = -seconds * 30;   // it runs towards the magpie
    context.beginPath();
    context.moveTo(elf.x, headY);
    context.lineTo(magpie.x, magpie.y);
    context.stroke();
    context.restore();
  }
  for (const ball of snowballs) {
    const share = (seconds - ball.start) / DEFENCE.flySeconds;
    if (share < 0) continue;
    const target = ball.hits ? ball.magpie : { x: ball.magpie.x + 60, y: ball.magpie.y - 50 };   // a miss sails past
    const x = ball.from.x + (target.x - ball.from.x) * share;
    const y = ball.from.y + (target.y - ball.from.y) * share - Math.sin(share * Math.PI) * ARC_PIXELS;
    context.save();
    context.fillStyle = SNOW_WHITE;
    context.strokeStyle = "rgba(60, 70, 110, 0.6)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(x, y, DEFENCE.ballRadius, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }
}

import { DEFENCE } from "../config/defence.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { ELF_LOOKS } from "../config/elfLooks.js";
import { ELF_NIGHT } from "../config/evening.js";
import { evening } from "../evening/eveningClock.js";
import { context } from "../draw/overlay.js";
import { cellToScreen } from "../world/screenMapping.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";

// The gap an elf has just chosen to repair: a faint dotted line from its head to it, fading out, so we catch it deciding.
export function drawChoices() {
  const now = performance.now() / 1000;
  const night = evening.progress >= ELF_NIGHT.switchAt;
  for (const elf of crew) {
    const age = now - (elf.choseAt ?? -Infinity);
    if (!elf.choice || elf.helper || age > DEFENCE.choiceLine.seconds) continue;
    const gap = cellToScreen(elf.choice.tile.cellX, elf.choice.tile.cellY);
    const headY = elf.y - (ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2) * elfScale(elf);
    const reach = Math.min(1, age / (DEFENCE.choiceLine.seconds * 0.3));   // it draws out to the gap, then fades
    context.save();
    context.globalAlpha = DEFENCE.choiceLine.alpha * (1 - age / DEFENCE.choiceLine.seconds);
    context.strokeStyle = night ? ELF_LOOKS[elf.personality]?.colour ?? PUPPET_PALETTE.ink : PUPPET_PALETTE.ink;
    context.lineWidth = DEFENCE.choiceLine.linePixels;
    context.setLineDash(DEFENCE.thoughtDash);
    context.beginPath();
    context.moveTo(elf.x, headY);
    context.lineTo(elf.x + (gap.x - elf.x) * reach, headY + (gap.y - headY) * reach);
    context.stroke();
    context.setLineDash([]);
    if (reach === 1) { context.beginPath(); context.arc(gap.x, gap.y, DEFENCE.choiceLine.ringPixels, 0, Math.PI * 2); context.stroke(); }
    context.restore();
  }
}

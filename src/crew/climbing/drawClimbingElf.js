import { ELF } from "../../config/elf.js";
import { drawElf } from "../../elf/drawElf.js";
import { elfScale } from "../updateElf.js";

const FALL_HOP = 0.5;   // falling: legs tucked, as at the top of a hop

// An elf in the branches: hopping (with its bowl on the way up), painting from its foothold, or falling.
export function drawClimbingElf(elf, seconds) {
  const baseScale = ELF.scale;
  ELF.scale = elfScale(elf);
  ELF.facing = elf.facing;
  const react = { surprise: elf.surprise, reaction: elf.personality };
  if (elf.task === "paintBranch") drawElf(elf.x, elf.y, "paint", seconds + elf.phase, react);
  else {
    const hop = elf.task === "fallFromTree" ? FALL_HOP : elf.hopProgress;
    drawElf(elf.x, elf.y, "hop", seconds + elf.phase, { hop, carrying: elf.carrying > 0, ...react });
  }
  ELF.scale = baseScale;
}

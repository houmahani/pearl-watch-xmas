import { TREE } from "../config/tree.js";
import { crew, homeOf } from "./crew.js";

const between = ([low, high]) => low + Math.random() * (high - low);

// Now and then a resting elf picks a new spot near its own and strolls there, so the four are never parked in a row.
export function strollHomes(seconds) {
  for (const elf of crew) {
    if (elf.helper || elf.ill || elf.leaving) continue;
    if (elf.strollAt === undefined) elf.strollAt = seconds + between(TREE.homeStroll.every);
    if (seconds < elf.strollAt) continue;
    elf.strollAt = seconds + between(TREE.homeStroll.every);
    if (elf.task !== "rest" || elf.idle?.partner || elf.idle?.name === "lap") continue;   // not in the middle of something
    elf.homeShift = (Math.random() * 2 - 1) * TREE.homeStroll.share;
    elf.home = homeOf(elf);
  }
}

import { inCells, inGrains } from "./grid.js";

export const SETTINGS = { stepsPerFrame: inCells(3), slideChance: 0.6, hitRadius: inCells(6), bowlSize: inGrains(400), scoopRadius: inCells(18), walkSpeed: 220, climbSpeed: 220, paintTime: 0.5, crewSize: 4, maxHelpers: 8, claimSpacing: inCells(16) };  // claimSpacing in cells: how far apart two elves' jobs must be  // radii in cells, speeds in px/s, paintTime in s

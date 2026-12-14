import { uniform, uint, float, vec3, vec4, color, select, mix, varying } from "three/tsl";
import { MAKER } from "../config/grid.js";
import { PATCHWORK } from "../config/patchwork.js";

// how much the patchwork shows (0 … 1), set by patchwork/patchwork.js
export const makerReveal = uniform(0);
const CORE_ELVES = PATCHWORK.day.length;

// Each grain's maker (bits 2–5: 0 the tree's own, 1 + elf index): its colour by day and at night, and whether one of the four made it.
export function buildMakerReveal(dotCell) {
  const maker = dotCell.shiftRight(uint(MAKER.shift)).bitAnd(uint(MAKER.mask));
  let dayInk = vec3(0), nightLight = vec3(0);
  PATCHWORK.day.forEach((ink, index) => {
    dayInk = select(maker.equal(uint(index + 1)), color(ink), dayInk);
    nightLight = select(maker.equal(uint(index + 1)), color(PATCHWORK.night[index]).mul(PATCHWORK.nightHeat), nightLight);
  });
  const byAnElf = select(maker.greaterThan(uint(0)).and(maker.lessThanEqual(uint(CORE_ELVES))), float(1), float(0));
  return { day: varying(vec4(dayInk, byAnElf)), night: varying(nightLight) };
}

// the dot's colour and opacity with the patchwork laid over: the elves' grains in their colours, the tree's own stepping back
export function revealMakers(colour, opacity, litUp, makers) {
  const amount = makerReveal.mul(makers.day.w);
  const makerColour = mix(makers.day.xyz, makers.night, litUp);
  const treeOwnStepsBack = float(1).sub(makerReveal.mul(float(1).sub(makers.day.w)).mul(PATCHWORK.treeOwnFade));
  return { colour: mix(colour, makerColour, amount), opacity: opacity.mul(treeOwnStepsBack) };
}
if (import.meta.env.DEV) window.makerReveal = makerReveal;   // debug: how much the patchwork shows

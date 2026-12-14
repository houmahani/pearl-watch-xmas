import { MAGPIE } from "../../config/magpies.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { treeGeometry } from "../../tree/treeGeometry.js";
import { coreElves, nameOf } from "../../warmth/warmth.js";
import { showTip } from "../../game/tip.js";

// What the magpies, as a flock, have learned about the visitor: on which side of the tree its taps chase them off. They come where it guards least.
export const mind = { guarded: { [-1]: 0, [1]: 0 }, toldSide: 0 };
const treeCentreX = () => cellToScreen(treeGeometry().centreX, 0).x;
export const sideOf = (screenX) => (screenX < treeCentreX() ? -1 : 1);

// 0 … 1: how much of the visitor's guarding is on this side
export function guardedShare(side) {
  const total = mind.guarded[-1] + mind.guarded[1];
  return total === 0 ? 0.5 : mind.guarded[side] / total;
}

// a magpie chased off on this side: the flock remembers; once it has clearly learned, an elf warns the visitor
export function noteShoo(screenX) {
  mind.guarded[sideOf(screenX)] += 1;
  const total = mind.guarded[-1] + mind.guarded[1];
  const watched = guardedShare(-1) > MAGPIE.mind.learnedAbove ? -1 : guardedShare(1) > MAGPIE.mind.learnedAbove ? 1 : 0;
  if (total < MAGPIE.mind.learnAfter || watched === 0 || watched === mind.toldSide) return;
  mind.toldSide = watched;
  const elf = coreElves()[0];
  if (elf) showTip(`${nameOf(elf)} whispers: “They've noticed you guard the ${watched < 0 ? "left" : "right"}. Watch the ${watched < 0 ? "right" : "left"}!”`);
}

// the side a magpie comes in from, when it is free to choose: mostly the less guarded one
export const chooseSide = () => (Math.random() < MAGPIE.mind.cunning ? (guardedShare(-1) < guardedShare(1) ? -1 : 1) : Math.random() < 0.5 ? -1 : 1);

// each night they remember a little less
export function forgetSome() { mind.guarded[-1] *= MAGPIE.mind.keepPerNight; mind.guarded[1] *= MAGPIE.mind.keepPerNight; }
export function resetMind() { Object.assign(mind, { guarded: { [-1]: 0, [1]: 0 }, toldSide: 0 }); }

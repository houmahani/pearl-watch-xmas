import { GLOBE } from "../config/globe.js";
import { GRID } from "../config/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { knockAt } from "../sand/knockAt.js";
import { noteBreakEvidence } from "../visitor/visitorBelief.js";
import { playSound } from "../sound/sounds.js";

const EVERYWHERE = GRID.width + GRID.height;   // cells: a knock this wide reaches every grain of the tree
const fury = { value: 0, at: -Infinity };

// Shaken hard, again and again (not once): the whole tree comes down, every grain and every pearl. Returns true if it fell.
export function feelFury(seconds, strength) {
  if (strength <= GLOBE.collapse.countsAbove || seconds - fury.at < GLOBE.collapse.countEverySeconds) return false;
  fury.value = fury.value * 0.5 ** ((seconds - fury.at) / GLOBE.collapse.furyHalfLife) + strength;
  fury.at = seconds;
  if (import.meta.env.DEV) console.debug(`[shake] strength ${strength.toFixed(2)} · fury ${fury.value.toFixed(2)} / ${GLOBE.collapse.fallAt}`);   // to tune how hard it takes
  if (fury.value < GLOBE.collapse.fallAt) return false;
  fury.value = 0;
  knockAt(treeGeometry().centreX, treeGeometry().centreY, EVERYWHERE);
  noteBreakEvidence(GLOBE.breakingWorth * GLOBE.collapse.fallAt);
  playSound("collapse");
  return true;
}

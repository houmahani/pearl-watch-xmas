import { DEFENCE } from "../config/defence.js";
import { GRID } from "../config/grid.js";
import { crew } from "./crew.js";
import { traitsOf } from "./personalities.js";
import { mind } from "../threats/magpie/magpieMind.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { cellToScreen } from "../world/screenMapping.js";
import { say } from "../speech/speech.js";

const sideWord = (side) => (side < 0 ? "left" : "right");
const spotFor = (side) => cellToScreen(treeGeometry().centreX + side * DEFENCE.sentry.treeShare * treeGeometry().width / 2, GRID.height).x;
export const sentryOf = () => crew.find((elf) => elf.sentrySide);

// Once the magpies have learned which side the visitor guards, the elf keenest to guard goes to watch the other one, and says so.
export function stepSentry() {
  const neglected = -mind.toldSide;
  if (neglected === 0) return;
  const current = sentryOf();
  if (current?.sentrySide === neglected) return;
  if (current) { current.sentrySide = neglected; say(current, `Now I'll watch the ${sideWord(neglected)}!`, DEFENCE.sentry.saySeconds); return; }
  const free = crew.filter((elf) => !elf.helper && !elf.ill && elf.task === "rest" && elf.climb <= 0);
  if (!free.length) return;
  const sentry = free.reduce((best, elf) => (traitsOf(elf).guard > traitsOf(best).guard ? elf : best));
  Object.assign(sentry, { task: "sentry", sentrySide: neglected, hole: null });
  say(sentry, `I'll watch the ${sideWord(neglected)}!`, DEFENCE.sentry.saySeconds);
}

// it walks to its side of the tree and keeps watch, facing out where the magpies come from
export function updateSentry(elf, walkTowards, deltaSeconds) {
  elf.sentryStill = walkTowards(elf, spotFor(elf.sentrySide), deltaSeconds);
  if (elf.sentryStill) elf.facing = elf.sentrySide;
}

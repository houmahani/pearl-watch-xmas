import { REBUILD } from "../config/rebuild.js";
import { ELF } from "../config/elf.js";
import { GRID } from "../config/grid.js";
import { REBUILD_LINES } from "../data/rebuildLines.js";
import { coreElves } from "../warmth/warmth.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { cellToScreen } from "../world/screenMapping.js";
import { screenToCell } from "../input/drag.js";
import { say } from "../speech/speech.js";
import { elfScale, walkTowards } from "../crew/updateElf.js";
import { ZONE_LINES, zoneUniforms } from "./rebuildUniforms.js";

const SAY_STAGGER_SECONDS = 0.45;
const RUN_PACE = 1.6;
export const conductors = { parts: [] };   // { zone, uniforms, elf, pace, done, helper }
const shape = treeGeometry();
const leftEdge = shape.centreX - shape.width / 2, rightEdge = shape.centreX + shape.width / 2;
const lowMiddle = (ZONE_LINES.top + GRID.height) / 2;
// the middle of each part, in cells
const ZONE_CENTRES = [
  { x: shape.centreX, y: (shape.topTip.y + ZONE_LINES.top) / 2 },
  { x: (leftEdge + ZONE_LINES.left) / 2, y: lowMiddle },
  { x: shape.centreX, y: lowMiddle },
  { x: (ZONE_LINES.right + rightEdge) / 2, y: lowMiddle },
];
export const zoneScreen = (zone) => cellToScreen(ZONE_CENTRES[zone].x, ZONE_CENTRES[zone].y);
// where its elf stands: under its part (the top's and the middle's either side of the trunk, not on top of each other)
const STAND_SHIFT = [-1, 0, 1, 0];   // top left of the trunk, middle right of it
const standX = (zone) => cellToScreen(ZONE_CENTRES[zone].x + STAND_SHIFT[zone] * shape.width * REBUILD.standApart, GRID.height).x;
export const handsOf = (elf) => ({ x: elf.x, y: elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength * 1.6) * elfScale(elf) });

// Each elf on the ground takes a part: the eager one the top, the others the side they stand nearest; a part with nobody waits.
// who takes which part of the tree (zone → elf): the eager one the top, the others the side they stand by
function chooseOwners() {
  const able = coreElves().filter((elf) => !elf.ill).sort((one, other) => one.x - other.x);
  const eager = able.find((elf) => elf.personality === "eager");
  const others = able.filter((elf) => elf !== eager);
  const zonesLeft = eager ? [1, 2, 3] : [1, 0, 3];   // with no eager one, the top goes with the middle's place
  const owners = new Map();
  if (eager) owners.set(0, eager);
  zonesLeft.slice(0, others.length).forEach((zone, order) => owners.set(zone, others[order]));
  return owners;
}
// the end's cloud takes each elf's colour where its part will be, before anyone pulls it home
export function colourZones() {
  const owners = chooseOwners();
  zoneUniforms.forEach((uniforms, zone) => { uniforms.maker.value = owners.has(zone) ? owners.get(zone).index + 1 : 0; });
}
export function assignParts(seconds) {
  const owners = chooseOwners();
  conductors.parts = zoneUniforms.map((uniforms, zone) => {
    const elf = owners.get(zone) ?? null;
    uniforms.maker.value = elf ? elf.index + 1 : 0;
    return { zone, uniforms, elf, pace: elf ? REBUILD.pace[elf.personality] * elf.coldPace : REBUILD.pace.nobody, done: false, helper: null };
  });
  [...owners.values()].forEach((elf, order) => Object.assign(elf, { task: "conduct", hole: null, marvel: null, climb: 0, onLadder: false, perched: false, sayPartAt: seconds + order * SAY_STAGGER_SECONDS }));
}
export const partOf = (elf) => conductors.parts.find((part) => part.elf === elf);

// They run under their part, say which, raise their hands and pull; their hands are where the grains fly through.
export function stepConductors(seconds, deltaSeconds) {
  for (const part of conductors.parts) {
    const { elf } = part;
    if (!elf) continue;
    walkTowards(elf, standX(part.zone), deltaSeconds * RUN_PACE);
    if (elf.sayPartAt !== null && seconds > elf.sayPartAt) { say(elf, REBUILD_LINES.parts[part.zone], 2, { urgent: true }); elf.sayPartAt = null; }
    const cell = screenToCell(handsOf(elf).x, handsOf(elf).y);
    part.uniforms.control.value.set(cell.x, cell.y);
    if (!part.done && part.uniforms.progress.value >= 1) { part.done = true; part.doneAt = seconds; }
  }
}
export function releaseConductors() {
  for (const elf of coreElves()) if (elf.task === "conduct") Object.assign(elf, { task: "rest", rebuildAsking: false, rebuildThanks: 0 });
  conductors.parts = [];
}

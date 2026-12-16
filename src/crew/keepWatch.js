import { DEFENCE } from "../config/defence.js";
import { GRID } from "../config/grid.js";
import { game } from "../game/gameState.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { cellToScreen } from "../world/screenMapping.js";
import { crew } from "./crew.js";
import { REST_TASKS } from "./updateElf.js";

const trunkX = () => cellToScreen(treeGeometry().centreX, GRID.height).x;
const isWatching = (elf) => elf.lookout && elf.task === "rest";

// While the others work at the tree, a free elf doesn't hang about in the middle: it keeps watch for magpies out on one side, facing out.
export function keepWatch(elf, walkTowards, deltaSeconds, scale) {
  elf.lookout = false;
  if (game.phase !== "playing" || !crew.some((other) => other !== elf && !other.helper && !REST_TASKS.has(other.task))) return false;
  const before = crew.filter((other) => other.index < elf.index && isWatching(other));   // the watchers who came first keep their place
  const homeSide = Math.sign(elf.home - trunkX()) || 1;
  const onSide = (side) => before.filter((other) => other.watchSide === side).length;
  elf.watchSide = onSide(homeSide) > onSide(-homeSide) ? -homeSide : homeSide;   // the side nobody watches yet
  const shape = treeGeometry();
  const spot = cellToScreen(shape.centreX + elf.watchSide * DEFENCE.lookout.treeShare * shape.width / 2, GRID.height).x + elf.watchSide * onSide(elf.watchSide) * DEFENCE.lookout.spacing * scale;
  elf.lookoutStill = walkTowards(elf, spot, deltaSeconds);
  if (elf.lookoutStill) elf.facing = elf.watchSide;
  elf.lookout = true;
  return true;
}

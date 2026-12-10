import { ELF, ORBIT } from "../config/elf.js";
import { GRID, WORLD } from "../config/grid.js";
import { MAGIC } from "../config/look.js";
import { CAMERA_DISTANCE } from "../render/renderer.js";
import { context, drawOnOverlay, drawOnWalkerLayer } from "../draw/overlay.js";
import { drawElf } from "../elf/drawElf.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { showWalkerCard } from "../scene/walkerCard.js";
import { worldToScreen } from "../world/screenMapping.js";
import { view } from "../world/view.js";

const GEOMETRY = treeGeometry();
const TRUNK_X = GEOMETRY.centreX / GRID.width * WORLD.width - WORLD.width / 2;
const BASE_HALF_WIDTH = GEOMETRY.width / 2 / GRID.width * WORLD.width;
const runner = { lastScreenX: 0, facing: 1 };

// one elf runs round the trunk on the ground, at its real depth: in front it is bigger, behind it the tree's dots and glow cover it
export function drawOrbitRunner(seconds) {
  const angle = seconds / ORBIT.lapSeconds * Math.PI * 2;
  const worldX = TRUNK_X + Math.cos(angle) * BASE_HALF_WIDTH * ORBIT.widthShare;
  const worldZ = Math.sin(angle) * BASE_HALF_WIDTH * MAGIC.coneDepth * ORBIT.depthShare;   // above 0: in front of the trunk
  const feet = worldToScreen(worldX, WORLD.bottom, worldZ);
  if (Math.abs(feet.x - runner.lastScreenX) > 0.01) runner.facing = Math.sign(feet.x - runner.lastScreenX);
  runner.lastScreenX = feet.x;
  const baseScale = ELF.scale, baseFacing = ELF.facing;
  ELF.scale = baseScale * view.scale * CAMERA_DISTANCE / (CAMERA_DISTANCE - worldZ);
  ELF.facing = runner.facing;
  drawOnWalkerLayer();
  context.clearRect(0, 0, innerWidth, innerHeight);
  drawElf(feet.x, feet.y, "walk", seconds * 1.6);
  drawOnOverlay();
  showWalkerCard(worldZ);
  ELF.scale = baseScale; ELF.facing = baseFacing;
}

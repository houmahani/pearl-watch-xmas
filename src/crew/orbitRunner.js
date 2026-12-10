import { ELF, ORBIT } from "../config/elf.js";
import { GRID, WORLD } from "../config/grid.js";
import { MAGIC } from "../config/look.js";
import { CAMERA_DISTANCE } from "../render/renderer.js";
import { context } from "../draw/overlay.js";
import { drawElf } from "../elf/drawElf.js";
import { starGeometry } from "../star/starGeometry.js";
import { hazeGlowUrl } from "../scene/hazeTexture.js";
import { cellToScreen, worldToScreen } from "../world/screenMapping.js";
import { view } from "../world/view.js";

const GEOMETRY = starGeometry();
const TRUNK_X = GEOMETRY.centreX / GRID.width * WORLD.width - WORLD.width / 2;
const BASE_HALF_WIDTH = GEOMETRY.width / 2 / GRID.width * WORLD.width;
const ELF_BOX = { wide: 60, high: 90 };   // px at scale 1, around the feet
// the tree's coverage (the glow's alpha), laid over the elf where it runs behind
const treeMask = new Image();
treeMask.src = hazeGlowUrl.href;
const runner = { lastScreenX: 0, facing: 1 };

// one elf runs round the trunk on the ground: in front it is bigger and over the tree, behind it is smaller and the tree hides it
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
  drawElf(feet.x, feet.y, "walk", seconds * 1.6);
  const behind = Math.max(0, -worldZ) / (BASE_HALF_WIDTH * MAGIC.coneDepth * ORBIT.depthShare);
  if (behind > 0 && treeMask.complete) hideBehindTree(feet, ELF.scale, behind);
  ELF.scale = baseScale; ELF.facing = baseFacing;
}

function hideBehindTree(feet, scale, behind) {
  const topLeft = cellToScreen(0, 0), bottomRight = cellToScreen(GRID.width, GRID.height);
  context.save();
  context.beginPath();
  context.rect(feet.x - ELF_BOX.wide * scale / 2, feet.y - ELF_BOX.high * scale, ELF_BOX.wide * scale, ELF_BOX.high * scale + 4);
  context.clip();
  context.globalCompositeOperation = "destination-out";
  context.globalAlpha = Math.min(1, behind * 2) * ORBIT.hidden;
  context.drawImage(treeMask, topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);
  context.restore();
}

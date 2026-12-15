import { ELF, LAP } from "../config/elf.js";
import { GRID, WORLD } from "../config/grid.js";
import { MAGIC } from "../config/look.js";
import { CAMERA_DISTANCE } from "../render/renderer.js";
import { context, drawOnOverlay, drawOnWalkerLayer } from "../draw/overlay.js";
import { drawElf } from "../elf/drawElf.js";
import { lerp } from "../helpers/math.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { showWalkerCard } from "../scene/walkerCard.js";
import { groundScreenY, screenToWorld, worldToScreen } from "../world/screenMapping.js";

const GEOMETRY = treeGeometry();
const TRUNK_X = GEOMETRY.centreX / GRID.width * WORLD.width - WORLD.width / 2;
const BASE_HALF_WIDTH = GEOMETRY.width / 2 / GRID.width * WORLD.width;
const BASE_HALF_DEPTH = BASE_HALF_WIDTH * MAGIC.coneDepth;
const FULL_TURN = Math.PI * 2;

// a point of the walk round the trunk, on the ground (angle 0 = right side, π/2 = in front)
export const lapPoint = (angle) => ({
  worldX: TRUNK_X + Math.cos(angle) * BASE_HALF_WIDTH * LAP.widthShare,
  worldZ: Math.sin(angle) * BASE_HALF_DEPTH * LAP.depthShare,
});
// the front of the tree's base at this x: an elf standing here is in front of every dot
function frontOfBase(worldX) {
  const across = (worldX - TRUNK_X) / BASE_HALF_WIDTH;
  return Math.sqrt(Math.max(0, 1 - across * across)) * BASE_HALF_DEPTH + LAP.frontMargin;
}

// one elf walking on the ground at its real depth, on the walker's layer: a little bigger in front, covered by the tree behind it
// staysInFront: on its way out and back it is still in front of the tree, wherever its feet are
export function drawWalker(walker, worldX, worldZ, baseScale, seconds, react = {}, staysInFront = false) {
  const feet = worldToScreen(worldX, WORLD.bottom, worldZ);
  if (Math.abs(feet.x - (walker.lastScreenX ?? feet.x)) > 0.01) walker.walkFacing = Math.sign(feet.x - walker.lastScreenX);
  walker.lastScreenX = feet.x;
  const savedScale = ELF.scale, savedFacing = ELF.facing;
  const perspective = CAMERA_DISTANCE / (CAMERA_DISTANCE - worldZ);
  ELF.scale = baseScale * (1 + (perspective - 1) * LAP.growWithDepth);   // only a hint of it: a real perspective makes it a giant in front of the tree
  ELF.facing = walker.walkFacing ?? 1;
  drawOnWalkerLayer();
  context.clearRect(0, 0, innerWidth, innerHeight);
  drawElf(feet.x, feet.y, "walk", seconds, react);
  drawOnOverlay();
  showWalkerCard(staysInFront ? Math.max(worldZ, frontOfBase(worldX)) : worldZ);
  ELF.scale = savedScale; ELF.facing = savedFacing;
}

// an elf at rest takes a walk round the tree: out from its spot, once round the trunk (outwards first), and back
export const lapDuration = () => LAP.leadSeconds * 2 + LAP.lapSeconds;
export function startLap(elf, seconds) {
  const homeX = screenToWorld(elf.x, groundScreenY()).x;
  const startAngle = Math.acos(Math.max(-1, Math.min(1, (homeX - TRUNK_X) / (BASE_HALF_WIDTH * LAP.widthShare))));
  return { name: "lap", until: seconds + lapDuration(), start: seconds, homeX, startAngle, turn: homeX < TRUNK_X ? 1 : -1 };
}

export function drawLappingElf(elf, seconds, elfSeconds, baseScale, react) {
  const lap = elf.idle, elapsed = seconds - lap.start;
  const start = lapPoint(lap.startAngle);
  const leaving = elapsed < LAP.leadSeconds, arriving = elapsed > LAP.leadSeconds + LAP.lapSeconds;
  let point = lapPoint(lap.startAngle + lap.turn * FULL_TURN * (elapsed - LAP.leadSeconds) / LAP.lapSeconds);
  if (leaving || arriving) {
    const progress = leaving ? elapsed / LAP.leadSeconds : 1 - (elapsed - LAP.leadSeconds - LAP.lapSeconds) / LAP.leadSeconds;
    point = { worldX: lerp(lap.homeX, start.worldX, progress), worldZ: lerp(0, start.worldZ, progress) };
  }
  drawWalker(elf, point.worldX, point.worldZ, baseScale, elfSeconds, react, leaving || arriving);
}

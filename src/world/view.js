import { VIEW } from "../config/view.js";
import { GRID, WORLD } from "../config/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const SHAPE_TOP_WORLD = WORLD.bottom + WORLD.height - treeGeometry().topTip.y / GRID.height * WORLD.height;
const toNdc = (shareFromTop) => 1 - 2 * shareFromTop;

// how the camera frames the world: the ground and the shape's top where VIEW puts them, wide enough on narrow windows
export const view = { halfHeight: 1, lookY: 0, eyeY: 0, pixelsPerWorld: 1, scale: 1 };
export function updateView() {
  const aspect = innerWidth / innerHeight;
  const groundNdc = toNdc(VIEW.groundOnScreen), topNdc = toNdc(VIEW.topOnScreen);
  const framedHalfHeight = (SHAPE_TOP_WORLD - WORLD.bottom) / (topNdc - groundNdc);
  view.halfHeight = Math.max(framedHalfHeight, VIEW.minVisibleWorldWidth / 2 / aspect);
  view.lookY = WORLD.bottom - groundNdc * view.halfHeight;
  view.eyeY = WORLD.bottom + VIEW.eyeAboveGround;
  view.pixelsPerWorld = innerHeight / (2 * view.halfHeight);
  view.scale = view.pixelsPerWorld / (VIEW.referenceWindowHeight / 2);
}
// a length drawn in screen pixels, grown or shrunk with the shape
export const inPixels = (value) => value * view.scale;
updateView();

import { VIEW } from "../config/view.js";

// how much of the world the screen shows: at least 2 units tall, and wide enough for the whole grid
export const view = { halfHeight: 1, pixelsPerWorld: 1, scale: 1 };
export function updateView() {
  const aspect = innerWidth / innerHeight;
  view.halfHeight = Math.max(1, VIEW.minVisibleWorldWidth / 2 / aspect);
  view.pixelsPerWorld = innerHeight / (2 * view.halfHeight);
  view.scale = view.pixelsPerWorld / (VIEW.referenceWindowHeight / 2);
}
// a length drawn in screen pixels, grown or shrunk with the star
export const inPixels = (value) => value * view.scale;
updateView();

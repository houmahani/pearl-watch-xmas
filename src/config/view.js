import { SHAPE } from "./shapes.js";

// how the scene fits the window
// minVisibleWorldWidth: set per shape in config/shapes.js; a shape's view overrides the rest
// referenceWindowHeight: the elves were drawn for this window height (px); they grow and shrink with the shape from there
// groundOnScreen / topOnScreen: where the ground line and the shape's top sit, as shares of the screen height from the top
// eyeAboveGround: how high the camera stands above the ground (world units): low = looking up at the shape
export const VIEW = {
  minVisibleWorldWidth: SHAPE.minVisibleWorldWidth, referenceWindowHeight: 900,
  groundOnScreen: 0.82, topOnScreen: 0.08, eyeAboveGround: 0.08, ...SHAPE.view,
};

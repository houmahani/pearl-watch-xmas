// how the scene fits the window
// minVisibleWorldWidth: how much width always fits on screen (world units); smaller = bigger tree and elves on narrow windows (a phone cuts the branches a little)
// referenceWindowHeight: the elves were drawn for this window height (px); they grow and shrink with the tree from there
// groundOnScreen / topOnScreen: where the ground line and the tree's top sit, as shares of the screen height from the top
// (the perspective lifts the top on screen, so the framing asks for it above the screen edge to get it near the top)
// eyeAboveGround: how high the camera stands above the ground (world units): low = looking up at the tree
export const VIEW = {
  minVisibleWorldWidth: 1.25, referenceWindowHeight: 900,
  groundOnScreen: 0.92, topOnScreen: -0.04, eyeAboveGround: 0.08,
};

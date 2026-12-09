import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// The shapes the grains can make. Each one's data is measured from its reference image by tools/measureStyleFrame.py.
// tree: imageBox and heightShare must stay in step with the tool. core / topTip / perch are fractions of the tree's box.
// look: this shape's own values for the settings in config/look.js and config/star.js (the rest are shared).
// homeSpots: where the crew lives, as shares of the shape's half width (inner pair, outer pair).
// minVisibleWorldWidth: how much width always fits on screen (world units); smaller = bigger shape on narrow windows.
export const SHAPES = {
  star: {
    name: "star", dataSuffix: "", regionTint: 0.8, speckTint: 0.85,   // tints: how far its colours are pulled towards REGION_COLOURS (the tree reference)
    look: {}, homeSpots: [0.72, 0.95], minVisibleWorldWidth: 2.25,
  },
  tree: {
    name: "tree", dataSuffix: "-tree", regionTint: 0, speckTint: 0, dotsFromImage: true,   // dotsFromImage: the reference's own dots, 1:1 (tools/extractDots.py)   // the tree's own measured colours, no re-tint
    imageBox: { left: 430, right: 1250, top: 60, bottom: 760 }, heightShare: 0.97, widthStretch: 0.86,   // widthStretch: slimmer than the image, so taller-looking (keep in step with tools/gridFit.py)   // bottom: the dense base, so the tree stands on the ground
    core: { x: 0.49, y: 0.6 }, topTip: { x: 0.5, y: 0 }, perch: { x: 0.69, y: 0.47 },
    look: {
      // as in the reference: a smooth wash makes the colour; small, even, dark dots (plum, rust) sit on it, packed on the branch tiers
      DOTS: { size: 0.8, sizeSpread: 1.1, minPixels: 1.2, crispness: 1, darkBias: 0.6, minOpacity: 1, shadeInfluence: 0.9, speckDepth: 0.9, toneSplit: 0.15, jitter: 0.25 },
      HAZE: { strength: 0.7, centreLight: 0.8, edgeVeil: 0.45, saturation: 1.2, edgeTightness: 1.2 },   // the wash covers the whole tree, as in the reference
      VOLUME: { dotStrength: 1, dotsPerGrain: 1, depth: 0.015 },   // one dot per grain, nearly flat: depth seen in perspective would scramble the even pattern
      PAPER: { fibres: 0.01 },
      COOL_EDGE: { strength: 1 },   // the blue, blurred lower right of the reference
      // evenSpacing: on the branches the reference's dots sit ~2 cells (~5 px) apart, evenly, almost a pattern; wider apart where it is sparse
      STAR: { densityGain: 8, centreBoost: 0.4, densityContrast: 1, evenSpacing: { minCells: 1.6, maxCells: 6 } },
    },
    // view: the perspective lifts the top on screen, so the framing asks for it above the screen edge to get it near the top
    view: { topOnScreen: -0.04 },
    homeSpots: [0.5, 0.8], minVisibleWorldWidth: 1.9,
  },
};
export const SHAPE = SHAPES[ADDRESS_OPTIONS.shape];

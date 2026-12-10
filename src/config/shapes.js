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
    imageBox: { left: 430, right: 1250, top: 60, bottom: 760 }, heightShare: 0.97, widthStretch: 1,   // widthStretch: slimmer than the image, so taller-looking (keep in step with tools/gridFit.py)   // bottom: the dense base, so the tree stands on the ground
    core: { x: 0.49, y: 0.6 }, topTip: { x: 0.5, y: 0 }, perch: { x: 0.69, y: 0.47 },
    look: {
      // the reference's own dots, each at its exact spot, size and ink colour (tools/extractDots.py), on its own wash; tuned by eye in the panel
      DOTS: { size: 0.9, sizeSpread: 2.75, jitter: 0, darkBias: 1.5, minPixels: 1.1, crispness: 0.85, minOpacity: 1, speckDepth: 1, depthFade: 0 },
      HAZE: { strength: 2, centreLight: 0, edgeVeil: 0.03, saturation: 1, edgeTightness: 1.6, coreGold: 0, coreWhite: 0 },   // the reference's own wash (dots lifted out): it keeps each tier's shape
      VOLUME: { dotStrength: 1, dotsPerGrain: 1, depth: 0 },   // the tree's roundness is MAGIC.coneDepth (scene/magic.js)
      CORE_LIGHT: { strength: 0.76 },
      PAPER: { grain: 0.012, fibres: 0 },   // one plain colour, no streaks: the tree carries all the colour
      FLOOR: { show: false, shadow: 0 },   // no floor band, no shadow: the tree stands in one plain colour
      COOL_EDGE: { strength: 1, mist: "#F4F7FB", mistLift: 0.35 },   // the blue, blurred lower right of the reference, on an almost snow-white icy mist
      ALIVE: { twinkleShare: 0.012, twinkleSpeed: 0.7, twinkleSharpness: 30, glint: "#F6F9FF", glintStrength: 0.9 },   // rare, brief snow-white glints
      MAGIC: { floatCells: 0.2, floatSpeed: 0.22, breezeCells: 0.9, breezeSeconds: 13, coneDepth: 0.8, swingAngle: 0.07, swingSeconds: 30, stirCells: 7, stirLiftCells: 50, shimmer: 0.2, lightShare: 0.004, gazeDepth: 0.05, exhaleShare: 0.03, currentCells: 0.8, backFade: 0.15, backBlur: 0.3, focusStrength: 1, focusBlur: 0.7, focusFade: 0.55, focusFrom: 0.1 },
      // evenSpacing: on the branches the reference's dots sit ~2 cells (~5 px) apart, evenly, almost a pattern; wider apart where it is sparse
      STAR: { densityGain: 8, centreBoost: 0.4, densityContrast: 1, evenSpacing: { minCells: 1.6, maxCells: 6 } },
    },
    // view: the perspective lifts the top on screen, so the framing asks for it above the screen edge to get it near the top
    view: { topOnScreen: -0.04 },
    homeSpots: [0.5, 0.8], minVisibleWorldWidth: 1.9,
  },
};
export const SHAPE = SHAPES[ADDRESS_OPTIONS.shape];

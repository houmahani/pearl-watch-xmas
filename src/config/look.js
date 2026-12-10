import { inCells } from "./grid.js";
import { SHAPE } from "./shapes.js";

export const PALETTE = { paper: "#F6E8DC", ink: "#2F2823" };   // paper measured from the tree reference ("Sapin de Noël en pointillisme éthéré")
export const PAPER = { grain: 0.012, fibres: 0, ...SHAPE.look.PAPER };
// an abstract floor that recedes behind the elves, and the floating star's soft shadow on it
export const FLOOR = { show: true, tone: "#EEDDCE", horizonTone: "#F6E8DC", depth: 40, distanceFade: 0.35, shadow: 0.22, shadowColour: "#9C7C73", ...SHAPE.look.FLOOR };   // depth in world units: far enough to reach the horizon   // how visible the paper texture is
// each grain is drawn as its own round dot (sizes in cells)
// edgePixels: width of a dot's soft edge in screen pixels at crispness 0 → 1 (dots stay clean discs at any size)
// shadeInfluence: how much the reference's own speck darkness decides where dark grains go (the rest is chance)
// speckDepth: below 1 = darker specks; toneSplit: above 0 = each grain clearly dark or light (smaller = sharper split)
// lightRichness / lightDepth: light grains carry the glow's colour, richer and darker, so they read as colour on the paper
export const DOTS = { edgePixels: [2.5, 0.8], shadeInfluence: 0.5, lightRichness: 1.8, lightDepth: 0.88, speckDepth: 1, toneSplit: 0, depthFade: 0.15, show: true, size: 1, crispness: 0.68, darkBias: 1.2, minOpacity: 0.6, bigDotOpacity: 0.5, minPixels: 1.6, sizeSpread: 2.3, jitter: 0.9, ...SHAPE.look.DOTS };
// the star as a real volume: each grain becomes several dots spread through the star's thickness
// the coloured glow behind the specks, taken from the style frame (specks blurred away)
export const HAZE = { coreGold: 0.7, coreWhite: 1, show: true, strength: 0.3, centreLight: 0.6, cream: "#FCD5BA", edgeVeil: 0.35, block: inCells(8), saturation: 1.9, edgeTightness: 2.5, ...SHAPE.look.HAZE };   // block: cells per side of one 'presence' square
export const VOLUME = { dotsPerGrain: 2, depth: 0.3, dotStrength: 1, thickPower: 0.7, edgeTranslucency: 1, centreWash: 0, ...SHAPE.look.VOLUME };   // depth in world units (front to centre)
// colours by region, measured from the tree reference ("Sapin de Noël en pointillisme éthéré"): glow = blurred, specks = the dots
export const REGION_COLOURS = {
  glow: { core: "#FAC79D", body: "#F3AC9A", top: "#EEC2B2", lowerLeft: "#CA96B0", lowerRight: "#E6D1CF" },
  specks: { core: "#BB675A", body: "#A3626D", top: "#834C55", lowerLeft: "#8B5E83", lowerRight: "#A38692" },   // the darkest 3% of specks in each region
};
// the core's light: light grains turn vivid gold towards the centre and almost white at the hottest point; dark specks thin out there
// grainGold: how far the core's grains turn gold; speckThinning: how many dark specks the light removes
// from / to: closeness to the core (0 = the shape's edge, 1 = its centre) where the light starts / is full
export const CORE_LIGHT = { gold: "#FFC86A", white: "#FFF5E2", from: 0.5, to: 0.95, strength: 1, grainGold: 0.35, speckThinning: 0.3, ...SHAPE.look.CORE_LIGHT };
// dust around the shape and out-of-focus grains in the foreground (colours measured from the tree reference: violet, plum, rose, blue-grey)
// around: fine dots that start near the grains and drift off (spread in cells, size in cells, drift in world units)
// foreground: big soft translucent discs close to the camera, low in the frame (z and y in world units, size in world units)
export const DUST = {
  colours: ["#996B91", "#8B5E83", "#CA96B0", "#CA96B0", "#A38692", "#A3626D"],
  around: { count: 220, spread: inCells(30), size: [0.7, 1.6], opacity: [0.35, 0.95], drift: 0.035, speed: 0.18 },
  foreground: { count: 7, z: [1.4, 2.1], y: [-1.02, -0.94], x: 1.0, size: [0.04, 0.08], opacity: [0.15, 0.3], drift: 0.015, speed: 0.1 },
  ground: { count: 70, z: [-0.35, 0.35], x: 0.9, baseWidth: 0.55, nearBaseShare: 0.85, size: [0.003, 0.006], opacity: [0.4, 0.85] },
  falling: { count: 2, size: [0.8, 1.3], opacity: [0.6, 1], seconds: [16, 28], sway: 0.04 },
  foregroundColours: ["#CA96B0", "#8B5E83", "#E6D1CF", "#F3AC9A", "#996B91"],
};

// it's alive: the core's light breathes, a few grains glint (twinkleSpeed in radians per second, sharpness: higher = shorter glints)
export const ALIVE = { breathSeconds: 6, breathAmount: 0.18, twinkleShare: 0.06, twinkleSpeed: 1.1, twinkleSharpness: 12, glint: "#FFC86A", glintStrength: 0.7, ...SHAPE.look.ALIVE };

// the cool edge (lower right of the tree reference): an icy blue-white mist, slate-blue dots going soft and blurred towards the edge
// from / to: across the shape (0 = centre, 1 = its side); topFrom / topTo: down from the centre (in outer radii); blur: extra size and softness at full
export const COOL_EDGE = { strength: 0, dots: "#6E7DA3", mist: "#E4E9EE", from: 0.3, to: 0.95, topFrom: -0.35, topTo: 0.25, blur: 0.5, fade: 0.65, ...SHAPE.look.COOL_EDGE };

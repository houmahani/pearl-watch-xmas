import { inCells } from "./grid.js";

export const PALETTE = { paper: "#F6E8DC", ink: "#2F2823" };   // paper measured from the tree reference ("Sapin de Noël en pointillisme éthéré")
// the paper is the air around the shape: halo (its warm light behind it, size in world units), dusk (towards the edges, from/to in halo sizes), mist (icy, low right)
export const PAPER = { grain: 0.012, fibres: 0, halo: "#FBE3CD", haloWidth: 1.1, haloHeight: 1.0, haloStrength: 0, dusk: "#E9E1E8", duskFrom: 0.9, duskTo: 2.6, duskStrength: 0, mist: "#EAF0F4", mistStrength: 0 };
// an abstract floor that recedes behind the elves
export const FLOOR = { show: false, tone: "#EEDDCE", horizonTone: "#F6E8DC", depth: 40, distanceFade: 0.35 };   // depth in world units: far enough to reach the horizon   // how visible the paper texture is
// the tree's shadow on the ground (scene/groundShadow.js); widths and offsets in base half widths, heights in world units
// contact: plum, a dense soft line where the base meets the ground, reaching a little up into the lowest dots; cast: cool slate-violet, trailing off to the right
export const GROUND_SHADOW = { strength: 1, contact: 0.55, contactColour: "#5E4360", contactWidth: 0.42, below: 0.012, above: 0.05,
  cast: 0.2, castColour: "#5B6690", castShift: 0.45, castLength: 0.4, castThickness: 0.008, nightLight: "#AFC0FF" };   // nightLight: the colour of its light pooled on the ground at night
// each grain is drawn as its own round dot (sizes in cells)
// edgePixels: width of a dot's soft edge in screen pixels at crispness 0 → 1 (dots stay clean discs at any size)
// speckDepth: below 1 = darker dots; each dot keeps the reference's own spot, size and ink colour (tools/extractDots.py)
export const DOTS = { edgePixels: [2.5, 0.8], speckDepth: 1, depthFade: 0, show: true, size: 0.9, crispness: 0.85, minPixels: 1.1, jitter: 0 };
// the tree as a real volume: each grain becomes several dots spread through the tree's thickness
// the coloured glow behind the specks, taken from the style frame (specks blurred away)
export const HAZE = { coreGold: 0, coreWhite: 0, show: true, strength: 2, centreLight: 0, cream: "#FCD5BA", edgeVeil: 0.03, block: inCells(8), saturation: 1, edgeTightness: 1.6 };   // the reference's own wash (dots lifted out): it keeps each tier's shape   // block: cells per side of one 'presence' square
export const VOLUME = { dotsPerGrain: 1, depth: 0, dotStrength: 1, thickPower: 0.7, edgeTranslucency: 1, centreWash: 0 };   // depth in world units (front to centre)
// the core's light in the glow: vivid gold, almost white at its heart (HAZE.coreGold / coreWhite say how much)
export const CORE_LIGHT = { gold: "#FFC86A", white: "#FFF5E2" };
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
export const ALIVE = { breathSeconds: 6, breathAmount: 0.18, twinkleShare: 0.012, twinkleSpeed: 0.7, twinkleSharpness: 30, glint: "#F6F9FF", glintStrength: 0.9};

// the cool edge (lower right of the tree reference): an icy blue-white mist, slate-blue dots going soft and blurred towards the edge
// from / to: across the shape (0 = centre, 1 = its side); topFrom / topTo: down from the centre (in outer radii); blur: extra size and softness at full
// the tree's magic (scene/magic.js): grains float a little; the branches sway in a breeze climbing the tree; the tree is a real cone, its dots swinging round the trunk (depth); the lower left is softly out of focus
// floatCells: how far a grain drifts; breezeCells: how far the top sways, breezeSeconds: one sway, breezeClimb: how late the top follows the base (radians), breezeTips: how much more the tips move, breezeLift: tips rise and dip with the sway;
// coneDepth: how round the tree is (1 = as deep as it is wide), swingAngle: how far each dot swings along its ring (radians), swingSeconds: one swing; back…: dots at the back are fainter and out of focus; depthSizing: how much perspective still sizes the dots (0 = none, 1 = full);
// light…: share of dots that rise as a snow-white light once per cycle, how long it lasts (share of the cycle), how far it rises, how much it grows;
// turn…: the tree sways on its trunk (radians, seconds per sway), gazeTurn: how far the cursor turns it at the window's edge (radians), gazeFollow: how fast it follows (per second); exhale…: share of edge grains breathed out per cycle, their flight (cells, turns);
// current…: the lace current along the tiers (cells, seconds per wave, waves along a branch, cells per tier of phase)
// shimmer: how much each dot's ink breathes (0–1), shimmerSeconds: one breath; stir…: the hand over the tree parts the dots (cells) and lifts them towards the eye, over a radius; full at this pointer speed (px/s); how fast it follows, rises and settles back (per second) focus…: where the soft focus is, blur and fade at full
export const MAGIC = { floatCells: 0.2, floatSpeed: 0.22, breezeCells: 0.9, breezeSeconds: 13, breezeClimb: 1.6, breezeTips: 1.2, breezeLift: 0.35, coneDepth: 0.8, swingAngle: 0.07, swingSeconds: 30, backFade: 0.15, backBlur: 0.3, depthSizing: 0.5,
  shimmer: 0.2, shimmerSeconds: 9,
  lightShare: 0.004, lightCycleSeconds: 23, lightShareOfCycle: 0.22, lightRiseCells: 4, lightColour: "#FBFDFF", lightGrow: 0.6,
  turnAngle: 0.22, turnSeconds: 26, gazeTurn: 0.3, gazeFollow: 1.5,
  exhaleShare: 0.03, exhaleCycleSeconds: 19, exhaleShareOfCycle: 0.6, exhaleCells: 40, exhaleTurns: 1.2,
  currentCells: 0.8, currentSeconds: 9, currentLength: 3.5, currentTierCells: 60, stirCells: 7, stirLiftCells: 50, stirRadiusCells: 14, stirFullSpeed: 900, stirFollow: 6, stirRise: 3, stirSettle: 0.9,
  focusFrom: 0.1, focusTo: 0.95, focusTopFrom: -0.1, focusTopTo: 0.5, focusStrength: 1, focusBlur: 0.7, focusFade: 0.55};
export const COOL_EDGE = { strength: 1, dots: "#6E7DA3", mist: "#F4F7FB", mistLift: 0.35, from: 0.3, to: 0.95, topFrom: -0.35, topTo: 0.25, blur: 0.5, fade: 0.65 };
// the hand over the tree (scene/hoverStir.js, scene/hoverLight.js): the dots swirl slowly round it, light up as it passes, and rings of light ripple out while it moves
// wakeCells: how far the dots are carried along the hand's movement (cells); reachSpread: how far each dot feels the hand, smallest and largest (× the radius; a wide spread leaves no edge); jostleCells: how far each dot is knocked its own way; jostleSpin: how fast that way turns;
// swirlCells: how far a dot turns round the hand at most (cells); lightRadiusCells: how far its light reaches; light: how much the dots light up at night (0–1; by day they are only carried along; parting, rings and light are for the night);
// nightFlare: at night how far above white a dot under the hand goes (so it blooms); grow: how much bigger a lit dot gets;
// ripple…: rings per second, how fast they travel (cells per second), how wide (cells), how far they go (cells), how much they push dots outward (cells) and light them
export const HOVER = { wakeCells: 6, reachSpread: [0.35, 2.2], jostleCells: 3, jostleSpin: 0.6, swirlCells: 3, lightRadiusCells: 22, light: 0.85, nightFlare: 2.2, grow: 0.5,
  ripplesPerSecond: 0.9, rippleSpeedCells: 70, rippleWidthCells: 5, rippleReachCells: 75, ripplePushCells: 1.6, rippleLight: 0.6 };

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
  // sky: motes floating all over the scene (dust/kinds/skyDust.js): x / height: share of the world's width and height they spread over; lowBias: above 1, more of them low down;
  // z: depth (world units); size (world units); drift (world units) and speed: how far and how fast each one wanders; softness: how blurred
  skyAtNight: 0.15,   // share of the sky motes' and the bokeh's opacity left at night: the night sky stays deep and clear
  sky: { count: 320, x: 1.25, height: 1.1, lowBias: 1.3, z: [-1.2, 1.2], size: [0.005, 0.014], opacity: [0.3, 0.75], drift: [0.03, 0.1], speed: [0.06, 0.18], softness: 0.3,
    colours: ["#B97FA5", "#C9A3C8", "#9C88D6", "#E8A98A", "#8AA6CF", "#D693A8"] },
  // bokeh: a few big soft out-of-focus motes far behind and close in front, for depth (same keys as sky)
  bokeh: { count: 28, x: 1.4, height: 1.1, lowBias: 1, z: [-2.4, 1.9], size: [0.05, 0.14], opacity: [0.07, 0.18], drift: [0.05, 0.14], speed: [0.03, 0.08], softness: 0.5,
    colours: ["#E9B8C9", "#C8B6EE", "#F6CDAF", "#B9D3E6"] },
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
export const MAGIC = { floatCells: 0.45, floatSpeed: 0.35, breezeCells: 0.9, breezeSeconds: 13, breezeClimb: 1.6, breezeTips: 1.2, breezeLift: 0.35, coneDepth: 0.8, swingAngle: 0.07, swingSeconds: 30, backFade: 0.15, backBlur: 0.3, depthSizing: 0.5,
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
export const HOVER = { wakeCells: 11, reachSpread: [0.35, 2.2], jostleCells: 7, jostleSpin: 0.9, swirlCells: 7, lightRadiusCells: 20, light: 0.8, nightFlare: 0.7, grow: 0.5, dayGrow: 0.8,   // dayGrow: by day the dots near the hand swell (no light: whitening read as a hole)
 
  ripplesPerSecond: 0.9, rippleSpeedCells: 70, rippleWidthCells: 6, rippleReachCells: 90, ripplePushCells: 3, rippleLight: 0.35 };
// The tree alive (scene/heartbeat.js, scene/tierFlow.js): it never loses its shape, each dot only swells, glows and drifts round its own place.
// HEARTBEAT: the tree breathes from its heart, barely: it swells and settles round its centre (breathCells at its edge, one breath every breathSeconds), and every periodSeconds a faint ring
// passes out from the heart to the edge (width: share of the radius), the dots it passes swelling a little (grow), nudged outwards (pushCells), a touch brighter at night (nightLight)
export const HEARTBEAT = { periodSeconds: 4.6, width: 0.16, grow: 0.1, pushCells: 0.5, nightLight: 0.08, breathSeconds: 6.5, breathCells: 0.7 };
// GRAIN_LIFE (scene/grainLife.js): each grain alive on its own: it swells and shrinks at its own pace (pulse: share of its size, pulseSeconds: slowest and quickest),
// nightPulse: share of the swelling a dot keeps once lit at night (swelling lit dots merge into white under the bloom);
// and now and then gives a little hop (hopShare: grains hopping at any moment, hopCells: how high, hopSeconds: one hop)
export const GRAIN_LIFE = { nightPulse: 0.3, pulse: 0.28, pulseSeconds: [1.6, 4.5], hopShare: 0.025, hopCells: 1.4, hopSeconds: 7 };
// SKY_WASHES (scene/skyWashes.js): big soft watercolour blooms drifting slowly on the day sky so it is never flat, fading out by dusk;
// each: colour, where it rests (share of the screen), its size (share of the screen), how far it drifts and how slowly (seconds per loop); strength: how much colour they give
export const SKY_WASHES = { strength: 0.55, blooms: [
  { colour: "#F4C6CF", at: [0.18, 0.7], size: [0.38, 0.32], drift: 0.08, seconds: 70 },
  { colour: "#D9CBF1", at: [0.82, 0.78], size: [0.42, 0.34], drift: 0.07, seconds: 85 },
  { colour: "#F9D9B8", at: [0.5, 0.35], size: [0.55, 0.3], drift: 0.05, seconds: 60 },
  { colour: "#CFE3EE", at: [0.9, 0.25], size: [0.3, 0.3], drift: 0.09, seconds: 95 },
  { colour: "#EBC9E2", at: [0.08, 0.2], size: [0.3, 0.26], drift: 0.08, seconds: 75 },
] };
// TIER_FLOW: the dots stream slowly out along each tier, each turning on a small loop round its place (cells), the loops in step along the branch so it reads as a current;
// flowSeconds: one turn; flowLength: turns along a branch from trunk to tip; tierCells: rows per tier out of step; jitter: how far each dot is its own (0–1)
export const TIER_FLOW = { cells: 0.9, flowSeconds: 6, flowLength: 4, tierCells: 45, jitter: 0.35 };
// A magpie near (scene/heartbeatClock.js): the tree's heartbeat quickens with it, and the suspense sound beats with it (sound/suspense.js); tension 0 → 1 (coming: comingTension, eyeing or diving: 1), eased over easeSeconds;
// comingSeconds / eyeSeconds: the beat's period while a magpie comes / eyes its pearl; boost: how much stronger each beat gets; edge: how dark the night closes in round the edges on each beat (0–1)
export const HEART_ALARM = { comingTension: 0.45, easeSeconds: 0.6, comingSeconds: 0.95, eyeSeconds: 0.62, boost: 0.9, edge: 0.55, edgeFade: 5 };

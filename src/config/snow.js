// The evening's snow (src/snow/): how much falls and settles comes from the evening (snowfall, snowCover in config/evening.js).
// falling: flakes in depth (z: from far behind the tree to close to the camera, world units), across (x, world units), from the top (top) down to the ground;
// size: in world units, close flakes are bigger and blurred (nearBlur); fallSeconds: one fall from top to ground, at random between the two; sway: side to side (world units)
// day / night: the flakes' colour by day (seen on the pale sky) and at night (they catch the light and glow a little)
export const SNOW = {
  falling: { count: 900, x: 2.4, z: [-0.8, 1.5], top: 1.35, size: [0.0022, 0.0055], fallSeconds: [10, 18], sway: 0.05, swaySpeed: 0.6,
    nearFrom: 0.9, nearBlur: 0.42, opacity: [0.3, 0.75], day: "#BCC3D8", night: "#C3CDF2", nightGlow: 0.5 },
  // ground: the snow lying below the ground line: how deep it shows at full cover (world units below the line), how far its soft top rises above the line,
  // the bumps of its surface (world units, waves along the line), its colour by day (white mixed into the sky's colour by dayWhiteness) and at night (lit bluish, brighter towards the tree),
  // edgeSoftness: how softly its far edge melts into the sky (world units), hazeDepth: how far down the sky's colour reaches into it (world units);
// sparkles: share of the glint spots that glint, how far apart the spots are (world units), how fast they twinkle, how bright at night (above 1 blooms)
  ground: { depth: 0.5, edgeSoftness: 0.035, hazeDepth: 0.22, rise: 0.012, bumps: 0.006, bumpWaves: 9, day: "#FFFFFF", dayWhiteness: 0.45, dayShade: "#D9D2DE", night: "#111A3C", nightNear: "#25346A", nightLight: "#4D62AE",
    sparkleShare: 0.03, glintSpacing: 0.012, sparkleSpeed: 1.6, sparkleNight: 2.2, sparkleColour: "#F4F7FF" },
};

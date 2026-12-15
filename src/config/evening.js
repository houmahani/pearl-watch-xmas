// The evening (src/evening/): from late afternoon to night over one visit.
// seconds: how long the whole evening lasts; each moment's colours are reached at its `at` (0 = arrival, 1 = night) and blended in between.
// sky: top of the frame and horizon; ink / elfFill: the elves' line and their body; glow: how much the tree's glow gives light instead of colour (0 = paper, 1 = night); dots: how far the lighting-up has run down the tree (each dot turns from ink to light at its own moment, the tip first);
// stars: how many stars show; dust: how much the drifting dust lights up; shadowLight: how much the tree's shadow turns into a pool of its light; words: the colour of the elves' verdict line;
// snowfall: how much snow is falling (0–1); snowCover: how much has settled on the ground (0–1)
// wash: how much of the daytime glow sheet shows (it only suits the afternoon; later the light comes from the dots themselves)
// pace: how the clock's time (share of seconds) turns into the evening's progress: a long afternoon, a quick change of light, a long night
export const EVENING = {
  pace: [[0, 0], [0.42, 0.3], [0.56, 0.75], [1, 1]],
  seconds: 240,
  moments: [
    { at: 0, name: "late afternoon", skyTop: "#F1E3DC", skyHorizon: "#F6E8DC", ink: "#2F2823", elfFill: "#F6E8DC", glow: 0, dots: 0, stars: 0, dust: 0, shadowLight: 0, words: "#4A3A3E", wash: 1, snowfall: 0, snowCover: 0.15 },
    { at: 0.3, name: "golden hour", skyTop: "#E6CFD0", skyHorizon: "#F8DBC4", ink: "#33282A", elfFill: "#F7E0CF", glow: 0.06, dots: 0, stars: 0, dust: 0.1, shadowLight: 0.1, words: "#4A3540", wash: 0.55, snowfall: 0.1, snowCover: 0.25 },
    { at: 0.55, name: "dusk", skyTop: "#8F84AE", skyHorizon: "#E4B8AE", ink: "#2A2234", elfFill: "#EBCFC4", glow: 0.3, dots: 0.5, stars: 0.1, dust: 0.45, shadowLight: 0.5, words: "#2E2640", wash: 0.35, snowfall: 0.55, snowCover: 0.45 },
    { at: 0.62, name: "lighting up", skyTop: "#5A5388", skyHorizon: "#B48FA8", ink: "#221D32", elfFill: "#E3CBC4", glow: 0.55, dots: 0.85, stars: 0.3, dust: 0.6, shadowLight: 0.7, words: "#F3E7EE", wash: 0, snowfall: 0.7, snowCover: 0.55 },
    { at: 0.72, name: "blue hour", skyTop: "#141B45", skyHorizon: "#3B3F78", ink: "#1A1C34", elfFill: "#CFCCDD", glow: 0.85, dots: 1, stars: 0.6, dust: 0.85, shadowLight: 0.9, words: "#F4ECF2", wash: 0, snowfall: 0.85, snowCover: 0.7 },
    { at: 1, name: "night", skyTop: "#050817", skyHorizon: "#141A3A", ink: "#121530", elfFill: "#C4C6DC", glow: 1, dots: 1, stars: 1, dust: 1, shadowLight: 1, words: "#F7EFF2", wash: 0, snowfall: 1, snowCover: 1 },
  ],
};
// how dots and dust shine at night: each keeps its own hue at full brightness, then a share of warm light is mixed in
// dustTint / dustTintShare: the cool light the drifting dust takes at night; dotGrow: how much bigger a dot gets once lit (0.4 = 40 %)
// Night colours measured from the night reference ("Sapin étoilé en particules lumineuses").
// hazeBrightness: the glow's light at full night (it adds to the sky, so less than by day keeps the dots readable on it); shapeBlur: how blurred the tree's outline is for it (texture levels), shapeSoftness: below 1 = fuller inside;
// halo / haloStrength / haloWidth / haloHeight: the violet light the tree spreads on the sky behind it (world units, paper depth)
export const NIGHT_LIGHT = { warm: "#D9DCFF", warmShare: 0.1, dustTint: "#AFC0F2", dustTintShare: 0.65, dotGrow: 0.4, dotBoost: 1.05, hazeBrightness: 0.45, shapeBlur: 1, shapeSoftness: 0.8, halo: "#1E2A5C", haloStrength: 0.8, haloWidth: 1.2, haloHeight: 1.4 };
// stars in the night sky (scene/paper.js): share of the paper's tiny squares that hold one, how high they start (0 = horizon, 1 = top), twinkle speed (radians per second)
// the lighting-up: how long one dot takes to turn (share of the run), how much each dot's moment is scattered (share of the run: large, so lights come on all over the tree, the top a little first, never half a tree dark)
export const LIGHTING_UP = { turnShare: 0.06, scatter: 0.45 };
export const STARS = { density: 0.0009, from: 0.35, size: 900, twinkleSpeed: 1.3, colour: "#F4F1FF" };
// The tree's own light at night: cool and coloured (pale lavender on the trunk → periwinkle → cobalt at the tips), no orange, no pink, not white.
// ramp: colour by distance from the trunk (0 = trunk, 1 = the tier's edge); column: width of the bright column (share of the tier's half width), narrowest: the least that half width counts for near the tip (share of the tree's width, so the column stays soft there);
// brightest / tipDim / baseDim: where down the tree it is brightest (0 = tip, 1 = base) and how much dimmer the tip and the base are; edgeLight: light left at the tier's edge; heat / dotHeat: how far above white the column's light and its dots go (so they spill the most); dotsTake: how much the dots' fairy-light colours (NIGHT_DOTS) are tinted by the ramp
export const NIGHT_TREE = {
  ramp: [[0, "#C9C2FF"], [0.3, "#A79FF6"], [0.6, "#7E92F2"], [0.85, "#5A70DC"], [1, "#3F4FAE"]],
  coolLowRight: "#7FA2E6", column: 0.5, narrowest: 0.14, brightest: 0.55, tipDim: 0.35, baseDim: 0.55, edgeLight: 0.25, heat: 1, dotHeat: 0.95, dotsTake: 0.25,
};
// Real glow (render/glowPass.js): bright light spills around itself, only as night falls (times the evening's glow).
// strength: how much it spills, radius: how far (0–1), threshold: how bright a pixel must be to spill (light above 1 spills most)
// duskThreshold: the threshold while the sky is still bright, so only the tree's light spills, never the pale horizon (it read as a band of fog)
export const BLOOM = { strength: 1.0, radius: 0.4, threshold: 0.45, duskThreshold: 1.0 };
// The dots' colours at night, like a string of fairy lights: each grain picks one at random (share = how many take it), the tree's night light (NIGHT_TREE) only tints them by place.
export const NIGHT_DOTS = [
  { colour: "#B4A2FF", share: 0.28 },   // lavender
  { colour: "#8EA6FF", share: 0.24 },   // periwinkle
  { colour: "#8FE0F2", share: 0.15 },   // ice aqua
  { colour: "#D3A4F6", share: 0.14 },   // orchid
  { colour: "#F2F0FF", share: 0.12 },   // moon white
  { colour: "#FFD88E", share: 0.07 },   // pale gold sparks
];
// The elves at night: at the lighting-up they turn into drawings of light (pale line, night-blue body), quickly so they never fade into the sky halfway.
// switchAt / switchLength: when (share of the evening) and how fast; glow / lineGlowPixels / lineGlowAlpha: the soft light around their lines (colour, px, strength); lineThicker: how much thicker their line is at night (0.45 = 45 %); pompomGlow: how far each pompom's light spreads (px)
// scarvesFrom / scarvesLength: when the evening turns cold enough for the elves to put their scarves on (share of the evening), and over how long
export const ELF_NIGHT = { scarvesFrom: 0.45, scarvesLength: 0.04, ink: "#262B58", fill: "#DCDDF0", glow: "#E6E9FF", switchAt: 0.6, switchLength: 0.02, lineGlowPixels: 3.5, lineGlowAlpha: 1, lineThicker: 0.45, pompomGlowPixels: 11 };
// night looks to try for the elves (panel: evening → elves at night): line (ink), body (fill), the light around the line (glow)
export const ELF_NIGHT_LOOKS = {
  "moonlit paper": { ink: "#262B58", fill: "#DCDDF0", glow: "#E6E9FF" },
  "luminous blue": { ink: "#F6F7FF", fill: "#3D4C96", glow: "#C8D4FF" },
  "lines of light": { ink: "#F6F7FF", fill: "#0B1029", glow: "#C8D4FF" },
  "lavender": { ink: "#FBFAFF", fill: "#7E78C4", glow: "#D9CCFF" },
  "candlelight": { ink: "#3A2A2A", fill: "#F1D7B5", glow: "#FFD9A0" },
};

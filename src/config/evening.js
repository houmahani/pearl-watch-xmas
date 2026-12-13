// The evening (src/evening/): from late afternoon to night over one visit.
// seconds: how long the whole evening lasts; each moment's colours are reached at its `at` (0 = arrival, 1 = night) and blended in between.
// sky: top of the frame and horizon; ink / elfFill: the elves' line and their body; glow: how much the tree's glow gives light instead of colour (0 = paper, 1 = night); dots: how far the lighting-up has run down the tree (each dot turns from ink to light at its own moment, the tip first);
// stars: how many stars show; dust: how much the drifting dust lights up; shadowLight: how much the tree's shadow turns into a pool of its light
export const EVENING = {
  seconds: 240,
  moments: [
    { at: 0, name: "late afternoon", skyTop: "#F1E3DC", skyHorizon: "#F6E8DC", ink: "#2F2823", elfFill: "#F6E8DC", glow: 0, dots: 0, stars: 0, dust: 0, shadowLight: 0 },
    { at: 0.3, name: "golden hour", skyTop: "#E6CFD0", skyHorizon: "#F8DBC4", ink: "#33282A", elfFill: "#F7E0CF", glow: 0.06, dots: 0, stars: 0, dust: 0.1, shadowLight: 0.1 },
    { at: 0.55, name: "dusk", skyTop: "#8F84AE", skyHorizon: "#E4B8AE", ink: "#2A2234", elfFill: "#EBCFC4", glow: 0.3, dots: 0, stars: 0.1, dust: 0.45, shadowLight: 0.5 },
    { at: 0.62, name: "lighting up", skyTop: "#5A5A8C", skyHorizon: "#B996A6", ink: "#221D32", elfFill: "#E3CBC4", glow: 0.55, dots: 0, stars: 0.3, dust: 0.6, shadowLight: 0.7 },
    { at: 0.72, name: "blue hour", skyTop: "#283160", skyHorizon: "#665F8E", ink: "#1C1A30", elfFill: "#D9C4C0", glow: 0.85, dots: 1, stars: 0.6, dust: 0.85, shadowLight: 0.9 },
    { at: 1, name: "night", skyTop: "#0B0E24", skyHorizon: "#26223F", ink: "#15142A", elfFill: "#CDB8B6", glow: 1, dots: 1, stars: 1, dust: 1, shadowLight: 1 },
  ],
};
// how dots and dust shine at night: each keeps its own hue at full brightness, then a share of warm light is mixed in
// hazeBrightness: the glow's light at full night (it adds to the sky, so less than by day keeps the dots readable on it)
export const NIGHT_LIGHT = { warm: "#FFE7CF", warmShare: 0.35, dotBoost: 1.15, hazeBrightness: 0.45, hazeLift: 0.5 };   // hazeLift: how much the night glow turns to its own hues (less grey smoke)
// stars in the night sky (scene/paper.js): share of the paper's tiny squares that hold one, how high they start (0 = horizon, 1 = top), twinkle speed (radians per second)
// the lighting-up: how long one dot takes to turn (share of the run), how much each dot's moment is scattered (share of the run)
export const LIGHTING_UP = { turnShare: 0.06, scatter: 0.12 };
export const STARS = { density: 0.0009, from: 0.35, size: 900, twinkleSpeed: 1.3, colour: "#F4F1FF" };

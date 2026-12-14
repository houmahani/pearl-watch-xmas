import { uniform, float, mix, smoothstep, sin, time, screenUV, color } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { eveningLight } from "../evening/eveningLight.js";

const AURORA = WONDERS.aurora;
// set by the wonders: how much of the northern lights shows (0 … 1)
export const auroraShow = uniform(0);

// The northern lights: curtains along a wavy lower edge, rays rising from it, aqua low turning violet high, swaying slowly; only in the dark.
const wave = sin(screenUV.x.mul(5).add(time.mul(0.25))).mul(0.05).add(sin(screenUV.x.mul(13).sub(time.mul(0.4))).mul(0.02));
const edge = float(AURORA.edgeY).add(wave);
const above = edge.sub(screenUV.y).div(AURORA.height);   // 0 at the lower edge, 1 at the top of the curtain
const curtain = smoothstep(float(-0.12), float(0.12), above).mul(float(1).sub(smoothstep(float(0.05), float(1), above)));   // a soft lower edge, fading high up
// fine rays of uneven width and brightness, drifting, rather than even stripes
const rays = sin(screenUV.x.mul(61).add(sin(screenUV.x.mul(7).add(time.mul(0.5))).mul(3))).mul(sin(screenUV.x.mul(23).sub(time.mul(0.3)))).mul(0.18).add(0.82);
// brighter folds here and there along the sky, moving slowly
const folds = sin(screenUV.x.mul(3.1).add(time.mul(0.15))).mul(0.3).add(0.7).mul(sin(screenUV.x.mul(1.7).sub(time.mul(0.1))).mul(0.2).add(0.8));
export const auroraLight = curtain.mul(rays).mul(folds).mul(auroraShow).mul(eveningLight.stars).mul(AURORA.strength);
const auroraColour = mix(color(AURORA.low), color(AURORA.high), above.clamp(0, 1));

// the sky with tonight's wonder laid on it
export const addSkyWonders = (sky) => sky.add(auroraColour.mul(auroraLight));
if (import.meta.env.DEV) window.wonders = { auroraShow };   // debug: the sky's wonders

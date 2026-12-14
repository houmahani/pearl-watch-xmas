import { uniform, float, vec2, mix, smoothstep, sin, exp, time, screenUV, color } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { eveningLight } from "../evening/eveningLight.js";

const MOON = WONDERS.moon, AURORA = WONDERS.aurora;
// set by the wonders: how much of the moon shows and how far it has risen (0 … 1), how much of the northern lights
export const moonShow = uniform(0), moonRise = uniform(0), auroraShow = uniform(0), screenAspect = uniform(innerWidth / innerHeight);
addEventListener("resize", () => { screenAspect.value = innerWidth / innerHeight; });

// The full moon: a pale disc with a soft halo, faint grey seas on it, rising behind the tree.
const moonCentre = vec2(MOON.x, mix(float(MOON.fromY), float(MOON.toY), moonRise));
const fromMoon = screenUV.sub(moonCentre).mul(vec2(screenAspect, 1)).length().div(MOON.radius);
// two soft grey seas, like the moon's own
const seaAt = (offset, size) => smoothstep(float(1), float(0.2), screenUV.sub(moonCentre.add(offset)).mul(vec2(screenAspect, 1)).length().div(MOON.radius * size));
const seas = seaAt(vec2(0.008, -0.008), 0.5).mul(0.1).add(seaAt(vec2(-0.012, 0.01), 0.35).mul(0.08));
const disc = float(1).sub(smoothstep(float(0.96), float(1), fromMoon));
const halo = exp(fromMoon.div(MOON.haloRadius).pow(2).negate()).mul(MOON.haloStrength);
export const moonLight = disc.add(halo).mul(moonShow);
const moonColour = color(MOON.colour).mul(float(MOON.heat).sub(seas.mul(disc)));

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

// the sky with tonight's wonders laid on it
export const addSkyWonders = (sky) => mix(sky, moonColour, moonLight.clamp(0, 1)).add(auroraColour.mul(auroraLight));
if (import.meta.env.DEV) window.wonders = { moonShow, moonRise, auroraShow };   // debug: the sky's wonders

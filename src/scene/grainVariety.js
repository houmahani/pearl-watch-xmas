import { uniform, float, vec2, vec3, fract, pow, mix, max, texture, smoothstep, color } from "three/tsl";
import { GRID } from "../config/grid.js";
import { ALIVE, CORE_LIGHT, DOTS, REGION_COLOURS } from "../config/look.js";
import { computeTwinkle } from "./twinkle.js";
import { SHAPE } from "../config/shapes.js";
import { hazeTexture } from "./hazeTexture.js";
import { computeRegionColour } from "./regionColour.js";
import { starGeometry } from "../star/starGeometry.js";

const GEOMETRY = starGeometry();

const LUMA = vec3(0.299, 0.587, 0.114);

export const darkBias = uniform(DOTS.darkBias);          // higher = fewer dark grains, more light coloured ones
export const faintestGrain = uniform(DOTS.minOpacity);   // opacity of the faintest grains
export const coreLight = uniform(CORE_LIGHT.strength);   // 0 = no light in the core, 1 = vivid gold to almost white


// Each grain gets its own tone, opacity and size from rolls tied to its shade and layer, so it keeps its look when it falls.
// Light grains take the glow's colour where they sit (they make the colour); dark ones are the specks (they make the texture);
// towards the core the light takes over: light grains go vivid gold.
export function buildGrainVariety({ shade, layer, cellX, cellY, speckColour, sizeRoll, glintRoll }) {
  const toneRoll = fract(shade.mul(13.73).add(layer.mul(0.71)));
  const opacityRoll = fract(shade.mul(5.19).add(layer.mul(0.29)).add(0.5));
  const glowSample = texture(hazeTexture, vec2(cellX.div(GRID.width), float(1).sub(cellY.div(GRID.height))));
  const glowHere = glowSample.rgb;
  const glowColour = mix(glowHere, computeRegionColour(cellX, cellY, REGION_COLOURS.glow), SHAPE.regionTint);
  const lightColour = mix(vec3(glowColour.dot(LUMA)), glowColour, DOTS.lightRichness).mul(DOTS.lightDepth);
  // the light: close to the core and inside the glow
  const closeness = float(1).sub(vec2(cellX, cellY).sub(vec2(GEOMETRY.centreX, GEOMETRY.centreY)).length().div(GEOMETRY.outerRadius));
  const heat = smoothstep(float(CORE_LIGHT.from), float(CORE_LIGHT.to), closeness).mul(glowSample.a).mul(coreLight).min(1);
  // toneSplit above 0: a grain is either a dark speck or a light grain, never the muddy mix of both
  const toneValue = pow(mix(toneRoll, shade, DOTS.shadeInfluence), darkBias);
  // the reference's own dots are drawn in their own colour
  const darkness = SHAPE.dotsFromImage ? float(1) : mix(toneValue, smoothstep(float(0.5 - DOTS.toneSplit / 2), float(0.5 + DOTS.toneSplit / 2), toneValue), float(DOTS.toneSplit > 0 ? 1 : 0)).mul(float(1).sub(heat.mul(CORE_LIGHT.speckThinning)));   // specks thin out a little in the light
  const litColour = mix(lightColour, color(CORE_LIGHT.gold), heat.mul(CORE_LIGHT.grainGold));   // grains stay rust-orange in the core: the gold is mostly between them
  const glint = computeTwinkle(glintRoll);   // each grain on its own: one glint here, one there, never a whole zone
  return {
    colour: mix(mix(litColour, speckColour.mul(DOTS.speckDepth), darkness), color(ALIVE.glint), glint.mul(ALIVE.glintStrength)),
    opacity: mix(faintestGrain, float(1), max(max(opacityRoll, darkness), glint)),
    sizeScale: float(1),
  };
}

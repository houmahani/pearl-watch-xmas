import * as THREE from "three/webgpu";
import { view } from "../world/view.js";
import { instanceIndex, instancedArray, uniform, uint, float, vec2, vec3, vec4, hash, uv, positionLocal, varying, clamp, fract, pow, mix, smoothstep, color, select } from "three/tsl";
import { CELL, GRID, WORLD } from "../config/grid.js";
import { starGeometry } from "../star/starGeometry.js";
import { COOL_EDGE, DOTS, HAZE, MAGIC, REGION_COLOURS, VOLUME } from "../config/look.js";
import { computeRegionColour } from "./regionColour.js";
import { SHAPE } from "../config/shapes.js";
import { buildGrainVariety } from "./grainVariety.js";
import { computeCoolEdge } from "./coolEdge.js";
import { computeHoverStir } from "./hoverStir.js";
import { computeLaceCurrent } from "./laceCurrent.js";
import { computeDriftingLight } from "./driftingLight.js";
import { computeExhale } from "./exhale.js";
import { gazeX, gazeY } from "./gaze.js";
import { computeBackness, computeBreeze, computeFloat, computeShimmer, computeSoftFocus, computeVolume } from "./magic.js";
import { buildThickness } from "../star/starShape.js";
import { SPECK_PALETTE } from "../star/speckPalette.js";
import { CAMERA_DISTANCE, scene } from "../render/renderer.js";
import { cellCount, cells } from "../sand/grid.js";
import { isEmpty } from "../sand/stepSand.js";
import { sandSheet } from "./sandSheet.js";

export const dotSize = uniform(DOTS.size);
export const dotSpread = uniform(DOTS.sizeSpread);
export const dotJitter = uniform(DOTS.jitter);
export const thicknessField = instancedArray(buildThickness(), "float");
export const volumeDepth = uniform(VOLUME.depth);
export const dotMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
export const starShape = starGeometry();
export const starCentreCell = vec2(starShape.centreX, starShape.centreY);
export const closenessToCentre = (cellPosition) => float(1).sub(cellPosition.sub(starCentreCell).length().div(starShape.outerRadius)).max(0);
export const dotCellIndex = instanceIndex.mod(uint(cellCount));       // which grain this dot belongs to
export const dotLayer = float(instanceIndex.div(uint(cellCount)));     // which of the grain's dots it is
export const dotCell = cells.element(dotCellIndex);
export const dotShade = float(dotCell.shiftRight(uint(8)).bitAnd(uint(255))).div(255);
// size comes from the grain's own shade (plus its layer), so it travels with the grain when it falls
export const sizeRoll = fract(dotShade.mul(7.31).add(dotLayer.mul(0.37)));
// thick parts of the star show more dots per grain (more matter), thin parts and fallen sand show one
export const extraDots = uniform(VOLUME.dotsPerGrain - 1);
export const thicknessHere = thicknessField.element(dotCellIndex);
export const visibleLayers = select(dotCell.bitAnd(uint(3)).equal(uint(CELL.held)), float(1).add(extraDots.mul(pow(thicknessHere, float(VOLUME.thickPower)))), float(1));
export const layerHidden = dotLayer.greaterThanEqual(visibleLayers);
// a small fixed offset per dot breaks the grid
export const jitterX = hash(instanceIndex).sub(0.5).mul(dotJitter);
export const jitterY = hash(instanceIndex.add(uint(99991))).sub(0.5).mul(dotJitter);
// measured dots sit at their exact spot in the cell (high 4 bits across, low 4 bits down), the others at its centre
export const dotSpot = dotCell.shiftRight(uint(24));
export const spotX = SHAPE.dotsFromImage ? float(dotSpot.shiftRight(uint(4)).bitAnd(uint(15))).div(15) : float(0.5);
export const spotY = SHAPE.dotsFromImage ? float(dotSpot.bitAnd(uint(15))).div(15) : float(0.5);
export const dotCellX = float(dotCellIndex.mod(uint(GRID.width))).add(spotX).add(jitterX);
export const dotCellY = float(dotCellIndex.div(uint(GRID.width))).add(spotY).add(jitterY);
// each grain carries its colour index (bits 16–23), so it keeps its colour when it falls
export const speckPalette = instancedArray(SPECK_PALETTE, "vec4");
export const dotColourIndex = dotCell.shiftRight(uint(16)).bitAnd(uint(SPECK_PALETTE.length / 4 - 1));
// the grain's own speck colour, pulled towards the reference's colour for where it is
export const speckTint = uniform(SHAPE.speckTint);
export const tintedSpeck = mix(speckPalette.element(dotColourIndex).xyz, computeRegionColour(dotCellX, dotCellY, REGION_COLOURS.specks), speckTint);
export const grainVariety = buildGrainVariety({ shade: dotShade, layer: dotLayer, cellX: dotCellX, cellY: dotCellY, speckColour: tintedSpeck, sizeRoll, glintRoll: hash(dotCellIndex.add(uint(4242))) });
// never smaller than ~1.3 screen pixels: tinier dots blur into grey
export const screenPixelsPerWorld = uniform(view.pixelsPerWorld);
export const minimumDotWorld = uniform(DOTS.minPixels / view.pixelsPerWorld);
export function fitMinimumDot() { eyeHeight.value = view.eyeY; screenPixelsPerWorld.value = view.pixelsPerWorld; minimumDotWorld.value = DOTS.minPixels / view.pixelsPerWorld; }
export const coolEdge = computeCoolEdge(dotCellX, dotCellY);
// measured dots keep their own size (diameter in fiftieths of a cell, in the shade bits)
// the lower left is softly out of focus
export const softFocus = computeSoftFocus(dotCellX, dotCellY);
export const dotWorldSize = select(isEmpty(dotCell).or(layerHidden), float(0),
  (SHAPE.dotsFromImage ? dotShade.mul(5.1).mul(dotSize) : dotSize.mul(mix(float(0.5), dotSpread, pow(sizeRoll, float(3)))).mul(grainVariety.sizeScale)).mul(WORLD.width / GRID.width).max(minimumDotWorld).mul(coolEdge.mul(COOL_EDGE.blur).add(1)).mul(softFocus.mul(MAGIC.focusBlur).add(1)));
export const isHeld = dotCell.bitAnd(uint(3)).equal(uint(CELL.held));
// depth: somewhere between the front and the back surface of the star at this spot
export const depthRoll = hash(instanceIndex.add(uint(31337))).mul(2).sub(1);
export const dotDepth = select(isHeld, depthRoll.mul(thicknessField.element(dotCellIndex)).mul(volumeDepth), depthRoll.mul(0.01));
// it's alive and round: held grains sit in the tree's volume, swing round the trunk, float around their spot and sway in the breeze
export const volumeOffset = select(isHeld, computeVolume(dotCellX, dotCellY, hash(dotCellIndex.add(uint(5151)))), vec3(0, 0, 0));
export const backness = computeBackness(volumeOffset.y);
export const hoverStir = select(isHeld, computeHoverStir(dotCellX, dotCellY), vec3(0, 0, 0));
export const driftingLight = computeDriftingLight(hash(dotCellIndex.add(uint(2323))));
export const exhale = computeExhale(hash(dotCellIndex.add(uint(6161))), dotCellX, thicknessHere.oneMinus());
// the point of view follows the cursor: a dot slides by its depth (front one way, back the other)
export const gazeSlide = vec2(gazeX, gazeY).mul(volumeOffset.y.add(hoverStir.z)).mul(MAGIC.gazeDepth);
export const aliveOffset = computeFloat(hash(instanceIndex.add(uint(7777)))).add(computeBreeze(dotCellX, dotCellY))
  .add(vec2(volumeOffset.x, driftingLight.rise.negate())).add(hoverStir.xy).add(computeLaceCurrent(dotCellX, dotCellY)).add(exhale.offset).add(gazeSlide);
export const floatOffset = select(isHeld, aliveOffset, vec2(0, 0));
export const flatX = dotCellX.add(floatOffset.x).div(GRID.width).mul(WORLD.width).sub(WORLD.width / 2);
export const flatY = float(WORLD.bottom + WORLD.height).sub(dotCellY.add(floatOffset.y).div(GRID.height).mul(WORLD.height));
// the star's centre in world units (the glow is centred on it)
export const starPivotY = WORLD.bottom + WORLD.height - starShape.centreY / GRID.height * WORLD.height;
// never below the floor
export const dotWorldY = flatY.max(dotWorldSize.mul(0.5).add(WORLD.bottom));
// a dot in front is pulled towards the eye's line, one behind pushed away from it, so at rest it lands on its spot in the reference: the outline stays, the depth shows as it moves
export const eyeHeight = uniform(view.eyeY);
export const worldDepth = dotDepth.add(volumeOffset.y.add(hoverStir.z).mul(WORLD.width / GRID.width));
export const towardsEye = float(1).sub(volumeOffset.z.mul(WORLD.width / GRID.width).div(CAMERA_DISTANCE));
export const placedX = flatX.mul(towardsEye);
export const placedY = dotWorldY.sub(eyeHeight).mul(towardsEye).add(eyeHeight).max(dotWorldSize.mul(0.5).add(WORLD.bottom));
export const placedSize = dotWorldSize.mul(mix(float(1), towardsEye, float(1 - MAGIC.depthSizing))).mul(select(isHeld, driftingLight.lit.mul(MAGIC.lightGrow).add(1), float(1)));   // front dots read a little bigger, back ones smaller
dotMaterial.positionNode = vec3(positionLocal.xy.mul(placedSize).add(vec2(placedX, placedY)), worldDepth);
export const distanceFromDotCentre = uv().sub(0.5).length();
// the centre is washed out by the light: specks fade towards cream there
export const centreWash = uniform(VOLUME.centreWash);
// translucent only where the star gets thin: edges and tips; the body and ridges stay solid
export const edgeTranslucency = uniform(VOLUME.edgeTranslucency);
export const thinness = float(1).sub(thicknessHere);
export const dotStrength = uniform(VOLUME.dotStrength);   // each dot is light: they only get dark where they stack up
export const dotCrispness = uniform(DOTS.crispness);   // 0 = soft edge, 1 = hard edge, measured in screen pixels
// everything the fragment stage needs, packed in two varyings: the GPU allows only a few, and one too many silently drops the whole frame
const centreLightHere = select(isHeld, pow(closenessToCentre(vec2(dotCellX, dotCellY)), float(2.2)), float(0));
const depthAndEdgeFade = select(isHeld, clamp(dotDepth.div(volumeDepth.max(0.0001)).mul(DOTS.depthFade).add(float(1).sub(DOTS.depthFade)), 0.5, 1).mul(mix(float(1), edgeTranslucency, pow(thinness, float(2)))), float(1));
const breathing = select(isHeld, computeShimmer(hash(dotCellIndex.add(uint(9191)))).mul(exhale.visible), float(1));
const litHere = select(isHeld, driftingLight.lit, float(0));
export const dotPlace = varying(vec4(coolEdge, softFocus, backness, centreLightHere));
export const dotLife = varying(vec4(depthAndEdgeFade, dotWorldSize.mul(screenPixelsPerWorld).max(1), breathing.max(litHere), litHere));
export const dotCentreLight = dotPlace.w;
export const dotLit = dotLife.w;
dotMaterial.colorNode = mix(mix(mix(grainVariety.colour, color(COOL_EDGE.dots), dotPlace.x), color(HAZE.cream), dotCentreLight.mul(centreWash)), color(MAGIC.lightColour), dotLit);
// the cool edge, the soft lower left and the back of the tree are out of focus
export const edgeWidth = mix(float(DOTS.edgePixels[0]), float(DOTS.edgePixels[1]), dotCrispness).div(dotLife.y).max(dotPlace.x.mul(0.45)).max(dotPlace.y.mul(0.45)).max(dotPlace.z.mul(MAGIC.backBlur * 0.45)).min(0.45);
dotMaterial.opacityNode = float(1).sub(smoothstep(float(0.5).sub(edgeWidth), float(0.5), distanceFromDotCentre))   // edges in rising order: reversed smoothstep is undefined in WGSL
  .mul(grainVariety.opacity).mul(dotStrength).mul(dotLife.x).mul(float(1).sub(dotPlace.x.mul(COOL_EDGE.fade))).mul(float(1).sub(dotPlace.y.mul(MAGIC.focusFade))).mul(float(1).sub(dotPlace.z.mul(MAGIC.backFade))).mul(dotLife.z).mul(float(1).sub(dotCentreLight.mul(centreWash).mul(0.5)));
export const sandDots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), dotMaterial, cellCount * VOLUME.dotsPerGrain);
sandDots.frustumCulled = false;
sandDots.renderOrder = 1;
scene.add(sandDots);
sandSheet.visible = !DOTS.show;
sandDots.visible = DOTS.show;

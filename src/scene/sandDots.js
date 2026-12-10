import * as THREE from "three/webgpu";
import { view } from "../world/view.js";
import { instanceIndex, instancedArray, uniform, uint, float, vec2, vec3, hash, uv, positionLocal, varying, clamp, fract, pow, mix, smoothstep, color, select } from "three/tsl";
import { CELL, GRID, WORLD } from "../config/grid.js";
import { starGeometry } from "../star/starGeometry.js";
import { COOL_EDGE, DOTS, HAZE, REGION_COLOURS, VOLUME } from "../config/look.js";
import { computeRegionColour } from "./regionColour.js";
import { SHAPE } from "../config/shapes.js";
import { buildGrainVariety } from "./grainVariety.js";
import { computeCoolEdge } from "./coolEdge.js";
import { buildThickness } from "../star/starShape.js";
import { SPECK_PALETTE } from "../star/speckPalette.js";
import { scene } from "../render/renderer.js";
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
export const grainVariety = buildGrainVariety({ shade: dotShade, layer: dotLayer, cellX: dotCellX, cellY: dotCellY, speckColour: tintedSpeck, sizeRoll });
// never smaller than ~1.3 screen pixels: tinier dots blur into grey
export const screenPixelsPerWorld = uniform(view.pixelsPerWorld);
export const minimumDotWorld = uniform(DOTS.minPixels / view.pixelsPerWorld);
export function fitMinimumDot() { screenPixelsPerWorld.value = view.pixelsPerWorld; minimumDotWorld.value = DOTS.minPixels / view.pixelsPerWorld; }
export const coolEdge = computeCoolEdge(dotCellX, dotCellY);
// measured dots keep their own size (diameter in fiftieths of a cell, in the shade bits)
export const dotWorldSize = select(isEmpty(dotCell).or(layerHidden), float(0),
  (SHAPE.dotsFromImage ? dotShade.mul(5.1).mul(dotSize) : dotSize.mul(mix(float(0.5), dotSpread, pow(sizeRoll, float(3)))).mul(grainVariety.sizeScale)).mul(WORLD.width / GRID.width).max(minimumDotWorld).mul(coolEdge.mul(COOL_EDGE.blur).add(1)));
export const isHeld = dotCell.bitAnd(uint(3)).equal(uint(CELL.held));
// depth: somewhere between the front and the back surface of the star at this spot
export const depthRoll = hash(instanceIndex.add(uint(31337))).mul(2).sub(1);
export const dotDepth = select(isHeld, depthRoll.mul(thicknessField.element(dotCellIndex)).mul(volumeDepth), depthRoll.mul(0.01));
export const flatX = dotCellX.div(GRID.width).mul(WORLD.width).sub(WORLD.width / 2);
export const flatY = float(WORLD.bottom + WORLD.height).sub(dotCellY.div(GRID.height).mul(WORLD.height));
// the star's centre in world units (the glow is centred on it)
export const starPivotY = WORLD.bottom + WORLD.height - starShape.centreY / GRID.height * WORLD.height;
// never below the floor
export const dotWorldY = flatY.max(dotWorldSize.mul(0.5).add(WORLD.bottom));
dotMaterial.positionNode = vec3(positionLocal.xy.mul(dotWorldSize).add(vec2(flatX, dotWorldY)), dotDepth);
export const distanceFromDotCentre = uv().sub(0.5).length();
// the centre is washed out by the light: specks fade towards cream there
export const centreWash = uniform(VOLUME.centreWash);
export const dotCentreLight = varying(select(isHeld, pow(closenessToCentre(vec2(dotCellX, dotCellY)), float(2.2)), float(0)));
dotMaterial.colorNode = mix(mix(grainVariety.colour, color(COOL_EDGE.dots), coolEdge), color(HAZE.cream), dotCentreLight.mul(centreWash));
// dots further back are paler, like haze; fallen sand isn't faded
// a light depth fade only (the body stays defined)
export const distanceFade = varying(select(isHeld, clamp(dotDepth.div(volumeDepth.max(0.0001)).mul(DOTS.depthFade).add(float(1).sub(DOTS.depthFade)), 0.5, 1), float(1)));
// translucent only where the star gets thin: edges and tips; the body and ridges stay solid
export const edgeTranslucency = uniform(VOLUME.edgeTranslucency);
export const thinness = float(1).sub(thicknessHere);
export const edgeFade = varying(select(isHeld, mix(float(1), edgeTranslucency, pow(thinness, float(2))), float(1)));
export const dotStrength = uniform(VOLUME.dotStrength);   // each dot is light: they only get dark where they stack up
// crispness: 0 = soft edge, 1 = hard edge; the edge is measured in screen pixels, so every dot is a clean disc
export const dotCrispness = uniform(DOTS.crispness);
export const dotPixels = varying(dotWorldSize.mul(screenPixelsPerWorld).max(1));
export const edgeWidth = mix(float(DOTS.edgePixels[0]), float(DOTS.edgePixels[1]), dotCrispness).div(dotPixels).max(varying(coolEdge).mul(0.45)).min(0.45);   // the cool edge is out of focus
dotMaterial.opacityNode = float(1).sub(smoothstep(float(0.5).sub(edgeWidth), float(0.5), distanceFromDotCentre))   // edges in rising order: reversed smoothstep is undefined in WGSL
  .mul(grainVariety.opacity).mul(dotStrength).mul(distanceFade).mul(edgeFade).mul(float(1).sub(varying(coolEdge).mul(COOL_EDGE.fade))).mul(float(1).sub(dotCentreLight.mul(centreWash).mul(0.5)));
export const sandDots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), dotMaterial, cellCount * VOLUME.dotsPerGrain);
sandDots.frustumCulled = false;
sandDots.renderOrder = 1;
scene.add(sandDots);
sandSheet.visible = !DOTS.show;
sandDots.visible = DOTS.show;

import * as THREE from "three/webgpu";
import { view } from "../world/view.js";
import { instanceIndex, instancedArray, uniform, uint, float, vec2, vec3, hash, uv, positionLocal, varying, clamp, fract, pow, mix, smoothstep, color, select } from "three/tsl";
import { CELL, GRID, WORLD } from "../config/grid.js";
import { starGeometry } from "../star/starGeometry.js";
import { DOTS, HAZE, VOLUME } from "../config/look.js";
import { buildThickness } from "../star/starShape.js";
import { SPECK_PALETTE } from "../data/speckPalette.js";
import { scene } from "../render/renderer.js";
import { cellCount, cells } from "../sand/grid.js";
import { isEmpty } from "../sand/stepSand.js";
import { sandSheet } from "./sandSheet.js";

// The star's held grains hover together; fallen sand stays on the ground.
export const hoverWorld = uniform(0);   // how far the star is lifted right now (world units), set from JS each frame
export const dotSize = uniform(DOTS.size);
export const dotSpread = uniform(DOTS.sizeSpread);
export const dotJitter = uniform(DOTS.jitter);
export const thicknessField = instancedArray(buildThickness(), "float");
export const volumeDepth = uniform(VOLUME.depth);
export const swayAngle = uniform(0);   // set from JS each frame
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
// never smaller than ~1.3 screen pixels: tinier dots blur into grey
export const minimumDotWorld = uniform(DOTS.minPixels / view.pixelsPerWorld);
export function fitMinimumDot() { minimumDotWorld.value = DOTS.minPixels / view.pixelsPerWorld; }
export const dotWorldSize = select(isEmpty(dotCell).or(layerHidden), float(0),
  dotSize.mul(mix(float(0.5), dotSpread, pow(sizeRoll, float(3)))).mul(WORLD.width / GRID.width).max(minimumDotWorld));
// a small fixed offset per dot breaks the grid
export const jitterX = hash(instanceIndex).sub(0.5).mul(dotJitter);
export const jitterY = hash(instanceIndex.add(uint(99991))).sub(0.5).mul(dotJitter);
export const dotCellX = float(dotCellIndex.mod(uint(GRID.width))).add(0.5).add(jitterX);
export const dotCellY = float(dotCellIndex.div(uint(GRID.width))).add(0.5).add(jitterY);
export const isHeld = dotCell.bitAnd(uint(3)).equal(uint(CELL.held));
// depth: somewhere between the front and the back surface of the star at this spot
export const depthRoll = hash(instanceIndex.add(uint(31337))).mul(2).sub(1);
export const dotDepth = select(isHeld, depthRoll.mul(thicknessField.element(dotCellIndex)).mul(volumeDepth), depthRoll.mul(0.01));
export const flatX = dotCellX.div(GRID.width).mul(WORLD.width).sub(WORLD.width / 2);
export const flatY = float(WORLD.bottom + WORLD.height).sub(dotCellY.div(GRID.height).mul(WORLD.height)).add(select(isHeld, hoverWorld, float(0)));
// only the star turns (around its own vertical axis); fallen sand stays put
export const tiltAngle = uniform(0);   // up/down tilt towards the mouse, set from JS each frame
// the star's centre in world units: it turns and tilts around this point
export const starPivotY = WORLD.bottom + WORLD.height - starShape.centreY / GRID.height * WORLD.height;
// 1. turn left/right around the vertical axis (only the star; fallen sand stays put)
export const turn = select(isHeld, swayAngle, float(0));
export const turnedX = flatX.mul(turn.cos()).add(dotDepth.mul(turn.sin()));
export const turnedZ = flatX.negate().mul(turn.sin()).add(dotDepth.mul(turn.cos()));
// 2. then tilt up/down around the horizontal axis through the star's centre
export const tilt = select(isHeld, tiltAngle, float(0));
export const heightFromPivot = flatY.sub(hoverWorld).sub(starPivotY);
export const tiltedY = heightFromPivot.mul(tilt.cos()).sub(turnedZ.mul(tilt.sin())).add(starPivotY).add(select(isHeld, hoverWorld, float(0)));
export const tiltedZ = heightFromPivot.mul(tilt.sin()).add(turnedZ.mul(tilt.cos()));
dotMaterial.positionNode = vec3(positionLocal.xy.mul(dotWorldSize).add(vec2(turnedX, tiltedY)), tiltedZ);
export const distanceFromDotCentre = uv().sub(0.5).length();
// each grain carries its colour index (bits 16–23), so it keeps its colour when it falls
export const speckPalette = instancedArray(SPECK_PALETTE, "vec4");
export const dotColourIndex = dotCell.shiftRight(uint(16)).bitAnd(uint(63));
// the centre is washed out by the light: specks fade towards cream there
export const centreWash = uniform(VOLUME.centreWash);
export const dotCentreLight = varying(select(isHeld, pow(closenessToCentre(vec2(dotCellX, dotCellY)), float(2.2)), float(0)));
dotMaterial.colorNode = mix(speckPalette.element(dotColourIndex).xyz, color(HAZE.cream), dotCentreLight.mul(centreWash));
// dots further back are paler, like haze; fallen sand isn't faded
// a light depth fade only (the body stays defined)
export const distanceFade = varying(select(isHeld, clamp(tiltedZ.div(volumeDepth).mul(0.15).add(0.85), 0.5, 1), float(1)));
// translucent only where the star gets thin: edges and tips; the body and ridges stay solid
export const edgeTranslucency = uniform(VOLUME.edgeTranslucency);
export const thinness = float(1).sub(thicknessHere);
export const edgeFade = varying(select(isHeld, mix(float(1), edgeTranslucency, pow(thinness, float(2))), float(1)));
export const dotStrength = uniform(VOLUME.dotStrength);   // each dot is light: they only get dark where they stack up
// crispness: 0 = soft fuzzy edge, 1 = hard edge
export const dotCrispness = uniform(DOTS.crispness);
export const edgeStart = mix(float(0.3), float(0.48), dotCrispness);
// contrast: a higher value pushes most specks towards full ink, like an engraving
export const dotContrast = uniform(DOTS.contrast);
export const inkAmount = dotShade.mul(0.75).add(0.25).pow(float(1).div(dotContrast)).min(1);
dotMaterial.opacityNode = smoothstep(float(0.5), edgeStart, distanceFromDotCentre)
  .mul(inkAmount).mul(dotStrength).mul(distanceFade).mul(edgeFade).mul(float(1).sub(dotCentreLight.mul(centreWash).mul(0.5)));
export const sandDots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), dotMaterial, cellCount * VOLUME.dotsPerGrain);
sandDots.frustumCulled = false;
sandDots.renderOrder = 1;
scene.add(sandDots);
sandSheet.visible = !DOTS.show;
sandDots.visible = DOTS.show;

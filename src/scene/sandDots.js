import * as THREE from "three/webgpu";
import { view } from "../world/view.js";
import { instanceIndex, instancedArray, uniform, uint, float, vec2, vec3, vec4, hash, uv, positionLocal, varying, clamp, pow, mix, smoothstep, color, select, sin, cos } from "three/tsl";
import { CELL, GRID, MAKER, WORLD } from "../config/grid.js";
import { flight } from "../rebuild/flightField.js";
import { computeRebuildMaker, computeRebuildOffset } from "../rebuild/flightPath.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { COOL_EDGE, DOTS, HAZE, HOVER, MAGIC, VOLUME, HEARTBEAT, GRAIN_LIFE } from "../config/look.js";
import { buildGrainVariety } from "./grainVariety.js";
import { computeCoolEdge } from "./coolEdge.js";
import { computeHoverStir } from "./hoverStir.js";
import { computeHoverLight } from "./hoverLight.js";
import { computeTremor } from "../globe/tremor.js";
import { computeStarWave } from "../star/starWave.js";
import { STAR } from "../config/pearls.js";
import { computeLaceCurrent } from "./laceCurrent.js";
import { computeHeartbeat } from "./heartbeat.js";
import { computeGrainLife } from "./grainLife.js";
import { computeStormSway } from "./stormSway.js";
import { computeTierFlow } from "./tierFlow.js";
import { computeDriftingLight } from "./driftingLight.js";
import { computeExhale } from "./exhale.js";
import { treeTurn } from "./treeTurn.js";
import { computeBackness, computeBreeze, computeFloat, computeShimmer, computeSoftFocus, computeVolume } from "./magic.js";
import { buildThickness } from "../tree/treeThickness.js";
import { SPECK_PALETTE } from "../tree/speckPalette.js";
import { CAMERA_DISTANCE, scene } from "../render/renderer.js";
import { cellCount, cells } from "../sand/grid.js";
import { isEmpty } from "../sand/stepSand.js";
import { sandSheet } from "./sandSheet.js";
import { eveningLight } from "../evening/eveningLight.js";
import { computeLightingUp } from "../evening/lightingUp.js";
import { NIGHT_LIGHT, NIGHT_TREE } from "../config/evening.js";
import { computeNightTreeLight } from "../evening/nightTreeLight.js";
import { pickNightDotColour } from "../evening/nightDotColour.js";
import { useGlowBlend } from "../evening/glowBlend.js";
import { buildMakerReveal, revealMakers } from "./makerReveal.js";
import { frostOver } from "./frostOnDots.js";

export const dotSize = uniform(DOTS.size);
export const dotJitter = uniform(DOTS.jitter);
export const thicknessField = instancedArray(buildThickness(), "float");
export const volumeDepth = uniform(VOLUME.depth);
export const dotMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
export const treeShape = treeGeometry();
export const treeCentreCell = vec2(treeShape.centreX, treeShape.centreY);
export const closenessToCentre = (cellPosition) => float(1).sub(cellPosition.sub(treeCentreCell).length().div(treeShape.outerRadius)).max(0);
export const dotCellIndex = instanceIndex.mod(uint(cellCount));       // which grain this dot belongs to
export const dotLayer = float(instanceIndex.div(uint(cellCount)));     // which of the grain's dots it is
export const dotCell = cells.element(dotCellIndex);
export const dotShade = float(dotCell.shiftRight(uint(8)).bitAnd(uint(255))).div(255);
// thick parts of the tree show more dots per grain (more matter), thin parts and fallen sand show one
export const extraDots = uniform(VOLUME.dotsPerGrain - 1);
export const thicknessHere = thicknessField.element(dotCellIndex);
export const visibleLayers = select(dotCell.bitAnd(uint(3)).equal(uint(CELL.held)), float(1).add(extraDots.mul(pow(thicknessHere, float(VOLUME.thickPower)))), float(1));
export const layerHidden = dotLayer.greaterThanEqual(visibleLayers);
// a small fixed offset per dot breaks the grid
export const jitterX = hash(instanceIndex).sub(0.5).mul(dotJitter);
export const jitterY = hash(instanceIndex.add(uint(99991))).sub(0.5).mul(dotJitter);
// each dot sits at its exact spot in the cell (high 4 bits across, low 4 bits down)
export const dotSpot = dotCell.shiftRight(uint(24));
export const spotX = float(dotSpot.shiftRight(uint(4)).bitAnd(uint(15))).div(15);
export const spotY = float(dotSpot.bitAnd(uint(15))).div(15);
export const dotCellX = float(dotCellIndex.mod(uint(GRID.width))).add(spotX).add(jitterX);
export const dotCellY = float(dotCellIndex.div(uint(GRID.width))).add(spotY).add(jitterY);
// each grain carries its colour index (bits 16–23), so it keeps its colour when it falls
export const speckPalette = instancedArray(SPECK_PALETTE, "vec4");
export const dotColourIndex = dotCell.shiftRight(uint(16)).bitAnd(uint(SPECK_PALETTE.length / 4 - 1));
export const grainVariety = buildGrainVariety({ speckColour: speckPalette.element(dotColourIndex).xyz, glintRoll: hash(dotCellIndex.add(uint(4242))) });
// never smaller than ~1.3 screen pixels: tinier dots blur into grey
export const screenPixelsPerWorld = uniform(view.pixelsPerWorld);
export const minimumDotWorld = uniform(DOTS.minPixels / view.pixelsPerWorld);
export function fitMinimumDot() { screenPixelsPerWorld.value = view.pixelsPerWorld; minimumDotWorld.value = DOTS.minPixels / view.pixelsPerWorld; }
export const coolEdge = computeCoolEdge(dotCellX, dotCellY);
// measured dots keep their own size (diameter in fiftieths of a cell, in the shade bits)
// the lower left is softly out of focus
export const softFocus = computeSoftFocus(dotCellX, dotCellY);
export const dotWorldSize = select(isEmpty(dotCell).or(layerHidden), float(0),
  dotShade.mul(5.1).mul(dotSize).mul(WORLD.width / GRID.width).max(minimumDotWorld).mul(coolEdge.mul(COOL_EDGE.blur).add(1)).mul(softFocus.mul(MAGIC.focusBlur).add(1)));
export const isHeld = dotCell.bitAnd(uint(3)).equal(uint(CELL.held));
// depth: somewhere between the front and the back surface of the tree at this spot
export const depthRoll = hash(instanceIndex.add(uint(31337))).mul(2).sub(1);
export const dotDepth = select(isHeld, depthRoll.mul(thicknessField.element(dotCellIndex)).mul(volumeDepth), depthRoll.mul(0.01));
// it's alive and round: held grains sit in the tree's volume, swing round the trunk, float around their spot and sway in the breeze
export const volumeOffset = select(isHeld, computeVolume(dotCellX, dotCellY, hash(dotCellIndex.add(uint(5151)))), vec3(0, 0, 0));
export const backness = computeBackness(volumeOffset.y);
const hoverRoll = hash(dotCellIndex.add(uint(1717)));   // each dot feels the hand its own way
export const hoverStir = select(isHeld, computeHoverStir(dotCellX, dotCellY, hoverRoll), vec3(0, 0, 0));
// the hand's light on this dot, and the ripple's push
export const hoverLight = computeHoverLight(dotCellX, dotCellY, hoverRoll);
const handLight = select(isHeld, hoverLight.light, float(0));
export const driftingLight = computeDriftingLight(hash(dotCellIndex.add(uint(2323))));
export const exhale = computeExhale(hash(dotCellIndex.add(uint(6161))), dotCellX, thicknessHere.oneMinus());
// the rebuild: the tree burst into a cloud, each grain flying home (cells)
const homeCellX = float(dotCellIndex.mod(uint(GRID.width))), homeCellY = float(dotCellIndex.div(uint(GRID.width)));
const rebuildFlight = computeRebuildOffset(homeCellX, homeCellY, dotCellIndex, flight.element(dotCellIndex).xy);
const rebuildOffset = rebuildFlight.offset;
const rebuildMaker = computeRebuildMaker(homeCellX, homeCellY, dotCellIndex, dotCell.shiftRight(uint(MAKER.shift)).bitAnd(uint(MAKER.mask)));
// the tree alive: its heartbeat rising through it, and the grains streaming along the tiers
const heartbeat = computeHeartbeat(dotCellX, dotCellY);
const heartBeatHere = select(isHeld, heartbeat.beat, float(0));
const grainLife = computeGrainLife(hash(dotCellIndex.add(uint(5151))));
const tierFlow = computeTierFlow(dotCellX, dotCellY, hash(dotCellIndex.add(uint(4343))));
export const aliveOffset = rebuildOffset.add(heartbeat.push).add(tierFlow).add(grainLife.hop).add(computeStormSway(dotCellX, dotCellY, hash(dotCellIndex.add(uint(6767))))).add(computeFloat(hash(instanceIndex.add(uint(7777)))).add(computeBreeze(dotCellX, dotCellY))
  .add(vec2(volumeOffset.x, driftingLight.rise.negate())).add(hoverStir.xy).add(hoverLight.ripplePush).add(computeLaceCurrent(dotCellX, dotCellY)).add(exhale.offset).add(computeTremor(hoverRoll)));
export const floatOffset = select(isHeld, aliveOffset, vec2(0, 0));
export const flatX = dotCellX.add(floatOffset.x).div(GRID.width).mul(WORLD.width).sub(WORLD.width / 2);
export const flatY = float(WORLD.bottom + WORLD.height).sub(dotCellY.add(floatOffset.y).div(GRID.height).mul(WORLD.height));
// the tree's centre in world units (the glow is centred on it)
export const treePivotY = WORLD.bottom + WORLD.height - treeShape.centreY / GRID.height * WORLD.height;
// never below the floor
export const dotWorldY = flatY.max(dotWorldSize.mul(0.5).add(WORLD.bottom));
// a dot in front is drawn a little smaller and lower, one behind a little bigger and higher, measured from the ground: at rest each lands on its spot in the reference,
// and the whole base, front to back, stands on the ground line instead of floating above or sinking below it
export const worldDepth = dotDepth.add(volumeOffset.y.add(hoverStir.z).mul(WORLD.width / GRID.width));
export const towardsEye = float(1).sub(volumeOffset.z.mul(WORLD.width / GRID.width).div(CAMERA_DISTANCE));
export const restX = flatX.mul(towardsEye);
export const placedY = dotWorldY.sub(WORLD.bottom).mul(towardsEye).add(WORLD.bottom).max(dotWorldSize.mul(0.5).add(WORLD.bottom));
// the tree turns on its trunk as one real volume (fallen sand stays on the ground)
export const TRUNK_WORLD_X = treeShape.centreX / GRID.width * WORLD.width - WORLD.width / 2;
const turnAngle = select(isHeld, treeTurn, float(0));
const fromTrunk = restX.sub(TRUNK_WORLD_X);
export const placedX = fromTrunk.mul(cos(turnAngle)).add(worldDepth.mul(sin(turnAngle))).add(TRUNK_WORLD_X);
export const turnedDepth = worldDepth.mul(cos(turnAngle)).sub(fromTrunk.mul(sin(turnAngle)));
// lit at night: when the lighting-up reaches this dot (0 → 1); a lit dot grows a little
export const dotLitUpHere = computeLightingUp(dotCellY, hash(dotCellIndex.add(uint(8383))));
const starLight = select(isHeld, computeStarWave(dotCellX, dotCellY), float(0));   // the star's wave of light passing
export const placedSize = select(isHeld, rebuildFlight.grow.add(1), float(1)).mul(heartBeatHere.mul(HEARTBEAT.grow).add(1)).mul(select(isHeld, mix(grainLife.size, float(1), dotLitUpHere.mul(1 - GRAIN_LIFE.nightPulse)), float(1))).mul(dotLitUpHere.mul(NIGHT_LIGHT.dotGrow).add(1).mul(starLight.mul(STAR.waveGrow).add(1)).mul(handLight.mul(HOVER.grow).add(1)).mul(select(isHeld, hoverLight.near.mul(dotLitUpHere.oneMinus()).mul(HOVER.dayGrow).add(1), float(1))).mul(dotWorldSize).mul(mix(float(1), towardsEye, float(1 - MAGIC.depthSizing))).mul(select(isHeld, driftingLight.lit.mul(MAGIC.lightGrow).add(1), float(1))));   // front dots read a little bigger, back ones smaller
dotMaterial.positionNode = vec3(positionLocal.xy.mul(placedSize).add(vec2(placedX, placedY)), turnedDepth);
export const distanceFromDotCentre = uv().sub(0.5).length();
// the centre is washed out by the light: specks fade towards cream there
export const centreWash = uniform(VOLUME.centreWash);
// translucent only where the tree gets thin: edges and tips; the body and ridges stay solid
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
export const dotDayColour = mix(mix(mix(grainVariety.colour, color(COOL_EDGE.dots), dotPlace.x), color(HAZE.cream), dotCentreLight.mul(centreWash)), color(MAGIC.lightColour), dotLit);
// the cool edge, the soft lower left and the back of the tree are out of focus
export const edgeWidth = mix(float(DOTS.edgePixels[0]), float(DOTS.edgePixels[1]), dotCrispness).div(dotLife.y).max(dotPlace.x.mul(0.45)).max(dotPlace.y.mul(0.45)).max(dotPlace.z.mul(MAGIC.backBlur * 0.45)).min(0.45);
export const dotOpacity = float(1).sub(smoothstep(float(0.5).sub(edgeWidth), float(0.5), distanceFromDotCentre))   // edges in rising order: reversed smoothstep is undefined in WGSL
  .mul(dotStrength).mul(dotLife.x).mul(float(1).sub(dotPlace.x.mul(COOL_EDGE.fade))).mul(float(1).sub(dotPlace.y.mul(MAGIC.focusFade))).mul(float(1).sub(dotPlace.z.mul(MAGIC.backFade))).mul(dotLife.z).mul(float(1).sub(dotCentreLight.mul(centreWash).mul(0.5)));
// by day ink on paper, at night each dot shines in its own hue
// at night each dot is a fairy light: its own colour from the night palette, tinted a little by the tree's night light where it stands, as bright as that light
const nightHere = computeNightTreeLight(dotCellX, dotCellY);
const fairyLight = mix(pickNightDotColour(hash(dotCellIndex.add(uint(2718)))), nightHere.colour, NIGHT_TREE.dotsTake);
const dotNight = varying(vec4(fairyLight.mul(nightHere.brightness.mul(0.5).add(0.6)).mul(NIGHT_TREE.dotHeat).mul(handLight.mul(HOVER.nightFlare).add(1)).mul(starLight.mul(STAR.waveLight).add(1)).mul(heartBeatHere.mul(HEARTBEAT.nightLight).add(1)), dotLitUpHere));   // at night the hand makes them flare, the heartbeat makes them glow
const dotLitUp = dotNight.w;
// the patchwork: whose work is where, each elf's grains in its colour
const patchwork = revealMakers(mix(dotDayColour, dotNight.xyz, dotLitUp), dotOpacity, dotLitUp, buildMakerReveal(rebuildMaker));
useGlowBlend(dotMaterial, frostOver(patchwork.colour), patchwork.opacity, dotLitUp);   // and the frost, on its night
export const sandDots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), dotMaterial, cellCount * VOLUME.dotsPerGrain);
sandDots.frustumCulled = false;
sandDots.renderOrder = 1;
scene.add(sandDots);
sandSheet.visible = !DOTS.show;
sandDots.visible = DOTS.show;

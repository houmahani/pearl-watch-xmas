import * as THREE from "three/webgpu";
import { Fn, If, instanceIndex, uniform, uint, int, float, vec2, vec3, vec4, uvec2, uv, pow, texture, textureStore, mix, color, select, Loop, smoothstep, positionWorld } from "three/tsl";
import { CELL, GRID, WORLD } from "../config/grid.js";
import { COOL_EDGE, CORE_LIGHT, HAZE } from "../config/look.js";
import { scene } from "../render/renderer.js";
import { breath } from "./twinkle.js";
import { computeCoolEdge } from "./coolEdge.js";
import { hazeTexture } from "./hazeTexture.js";
import { eveningLight } from "../evening/eveningLight.js";
import { useGlowBlend } from "../evening/glowBlend.js";
import { computeNightTreeLight } from "../evening/nightTreeLight.js";
import { NIGHT_LIGHT, NIGHT_TREE } from "../config/evening.js";

const FLOOR_EDGE_SOFTNESS = 0.035;   // world units over which the glow fades in above the ground line, into the tree's shadow
import { cells, homeMask } from "../sand/grid.js";
import { treeTurn } from "./treeTurn.js";
import { TRUNK_WORLD_X, closenessToCentre, treePivotY } from "./sandDots.js";


// presence: for each block of cells, the share of the tree's grains still in place (1 = whole, 0 = all gone)
export const presenceWidth = Math.ceil(GRID.width / HAZE.block), presenceHeight = Math.ceil(GRID.height / HAZE.block);
export const presenceTexture = new THREE.StorageTexture(presenceWidth, presenceHeight);
presenceTexture.magFilter = THREE.LinearFilter;   // soft between blocks
presenceTexture.minFilter = THREE.LinearFilter;
export const measurePresence = Fn(() => {
  const blockX = int(instanceIndex.mod(uint(presenceWidth)));
  const blockY = int(instanceIndex.div(uint(presenceWidth)));
  const inPlace = float(0).toVar();
  const belongs = float(0).toVar();
  Loop(HAZE.block, ({ i }) => {
    Loop(HAZE.block, ({ i: j }) => {
      const cellX = blockX.mul(HAZE.block).add(int(i));
      const cellY = blockY.mul(HAZE.block).add(int(j));
      If(cellX.lessThan(GRID.width).and(cellY.lessThan(GRID.height)), () => {
        const index = cellY.mul(GRID.width).add(cellX);
        If(homeMask.element(index).equal(uint(1)), () => {
          belongs.addAssign(1);
          If(cells.element(index).bitAnd(uint(3)).equal(uint(CELL.held)), () => { inPlace.addAssign(1); });
        });
      });
    });
  });
  const share = select(belongs.greaterThan(0), inPlace.div(belongs.max(1)), float(1));
  textureStore(presenceTexture, uvec2(uint(blockX), uint(blockY)), vec4(share, 0, 0, 1)).toWriteOnly();
})().compute(presenceWidth * presenceHeight);

export const hazeStrength = uniform(HAZE.strength);
export const hazeMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
export const hazeSample = texture(hazeTexture, uv());
export const presenceHere = texture(presenceTexture, vec2(uv().x, uv().y.oneMinus())).r;   // storage textures read upside down
export const hazeSaturation = uniform(HAZE.saturation);
export const hazeGrey = hazeSample.rgb.dot(vec3(0.299, 0.587, 0.114));
export const hazeCell = vec2(uv().x.mul(GRID.width), uv().y.oneMinus().mul(GRID.height));
export const hazeCloseness = closenessToCentre(hazeCell);
export const centreLight = uniform(HAZE.centreLight);
export const edgeVeil = uniform(HAZE.edgeVeil);
export const lightCore = pow(hazeCloseness, float(2.5));                  // 1 at the centre, gone halfway out
export const richHaze = mix(vec3(hazeGrey), hazeSample.rgb, hazeSaturation);  // above 1 = richer colours
// the core's light: vivid gold, almost white at its heart
export const hazeColour = mix(mix(mix(richHaze, color(COOL_EDGE.mist), computeCoolEdge(hazeCell.x, hazeCell.y)), color(CORE_LIGHT.gold), lightCore.mul(HAZE.coreGold)), color(CORE_LIGHT.white), pow(lightCore, float(2.5)).mul(HAZE.coreWhite));
// strength: a thin veil at the edges, the slider's value in the body, full light at the centre
export const hazeAmount = mix(edgeVeil, hazeStrength, hazeCloseness.mul(2).min(1)).add(lightCore.mul(centreLight).mul(breath)).min(1);
// cut at the floor: the glow never shows below the ground line
export const aboveFloor = smoothstep(float(WORLD.bottom), float(WORLD.bottom + FLOOR_EDGE_SOFTNESS), positionWorld.y);
// tight to the shape: the glow's soft outer edge is pulled in, so no coloured veil around it
// the cool edge's icy mist, almost snow white, shows even where the glow's edges are dimmed
export const coolMist = computeCoolEdge(hazeCell.x, hazeCell.y).mul(COOL_EDGE.mistLift).mul(smoothstep(float(0.02), float(0.3), hazeSample.a));
export const hazeOpacity = pow(hazeSample.a, float(HAZE.edgeTightness)).mul(hazeAmount).max(coolMist).mul(presenceHere).mul(aboveFloor);
// by day the glow is a wash of colour on the paper, at night the tree's light
// at night: the tree's own light (measured from the night reference) inside a smoothed outline, no daytime wash and no blotches
const nightLight = computeNightTreeLight(hazeCell.x, hazeCell.y);
const nightShape = pow(texture(hazeTexture, uv()).level(NIGHT_LIGHT.shapeBlur).a, float(NIGHT_LIGHT.shapeSoftness)).mul(presenceHere).mul(aboveFloor);
const glowColour = mix(hazeColour, nightLight.colour.mul(nightLight.brightness).mul(NIGHT_LIGHT.hazeBrightness).mul(nightLight.column.mul(NIGHT_TREE.heat - 1).add(1)), eveningLight.glow);
useGlowBlend(hazeMaterial, glowColour, mix(hazeOpacity, nightShape, eveningLight.glow), eveningLight.glow);
export const hazeGeometry = new THREE.PlaneGeometry(WORLD.width, WORLD.height);
hazeGeometry.translate(-TRUNK_WORLD_X, WORLD.bottom + WORLD.height / 2 - treePivotY, 0);   // so it turns around the trunk
export const hazeSheet = new THREE.Mesh(hazeGeometry, hazeMaterial);
hazeSheet.renderOrder = 0;   // drawn first, the specks go on top
hazeSheet.visible = HAZE.show;
hazeSheet.position.set(TRUNK_WORLD_X, treePivotY, 0);
scene.add(hazeSheet);
// the glow turns with the tree
export function turnHaze() { hazeSheet.rotation.y = treeTurn.value; }

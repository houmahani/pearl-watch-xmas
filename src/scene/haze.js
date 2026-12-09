import * as THREE from "three/webgpu";
import { Fn, If, instanceIndex, uniform, uint, int, float, vec2, vec3, vec4, uvec2, uv, pow, texture, textureStore, mix, color, select, Loop } from "three/tsl";
import { CELL, GRID, WORLD } from "../config/grid.js";
import { HAZE } from "../config/look.js";
import { scene } from "../render/renderer.js";
import { cells, starMask } from "../sand/grid.js";
import { closenessToCentre, starPivotY } from "./sandDots.js";

// The coloured glow, taken from the style frame with the specks blurred away (see data/README.md).
export const hazeGlowUrl = new URL("../data/hazeGlow.png", import.meta.url);
export const hazeTexture = await new THREE.TextureLoader().loadAsync(hazeGlowUrl);
hazeTexture.colorSpace = THREE.SRGBColorSpace;

// presence: for each block of cells, the share of the star's grains still in place (1 = whole, 0 = all gone)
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
        If(starMask.element(index).equal(uint(1)), () => {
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
hazeMaterial.colorNode = mix(richHaze, color(HAZE.cream), lightCore.mul(0.6));
// strength: a thin veil at the edges, the slider's value in the body, full light at the centre
export const hazeAmount = mix(edgeVeil, hazeStrength, hazeCloseness.mul(2).min(1)).add(lightCore.mul(centreLight)).min(1);
hazeMaterial.opacityNode = hazeSample.a.mul(presenceHere).mul(hazeAmount);
export const hazeGeometry = new THREE.PlaneGeometry(WORLD.width, WORLD.height);
hazeGeometry.translate(0, WORLD.bottom + WORLD.height / 2 - starPivotY, 0);   // so it turns around the star's centre
export const hazeSheet = new THREE.Mesh(hazeGeometry, hazeMaterial);
hazeSheet.renderOrder = 0;   // drawn first, the specks go on top
hazeSheet.visible = HAZE.show;
scene.add(hazeSheet);

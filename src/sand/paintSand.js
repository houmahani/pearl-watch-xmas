import * as THREE from "three/webgpu";
import { Fn, instanceIndex, uint, float, vec4, uvec2, textureStore, color, select } from "three/tsl";
import { GRID } from "../config/grid.js";
import { PALETTE } from "../config/look.js";
import { cellCount, cells } from "./grid.js";
import { isEmpty } from "./stepSand.js";

export const sandTexture = new THREE.StorageTexture(GRID.width, GRID.height);
sandTexture.magFilter = THREE.NearestFilter;
sandTexture.minFilter = THREE.NearestFilter;

export const paintSand = Fn(() => {
  const cellX = instanceIndex.mod(uint(GRID.width));
  const cellY = instanceIndex.div(uint(GRID.width));
  const cell = cells.element(instanceIndex);
  const shade = float(cell.shiftRight(uint(8)).bitAnd(uint(255))).div(255);
  // no colour yet: every grain is ink, from a faint grey to dark, like an engraving
  const inkStrength = shade.mul(shade).mul(0.75).add(0.2);
  const alpha = select(isEmpty(cell), float(0), inkStrength);
  const finalColour = color(PALETTE.ink);
  textureStore(sandTexture, uvec2(cellX, cellY), vec4(finalColour, alpha)).toWriteOnly();
})().compute(cellCount);

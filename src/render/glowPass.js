import * as THREE from "three/webgpu";
import { pass } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { BLOOM } from "../config/evening.js";
import { camera, renderer, scene } from "./renderer.js";

const ANTIALIAS_SAMPLES = 4;

// The scene drawn once into a light buffer that keeps light above white, then its brightest parts spilled around them (bloom).
const scenePass = pass(scene, camera, { samples: ANTIALIAS_SAMPLES });
const sceneColour = scenePass.getTextureNode("output");
export const glowSpill = bloom(sceneColour, 0, BLOOM.radius, BLOOM.threshold);
export const glowPipeline = new THREE.PostProcessing(renderer);
glowPipeline.outputNode = sceneColour.add(glowSpill);

// how much the light spills, from the evening (0 by day, BLOOM.strength at night); the threshold comes down only as the sky goes dark
export function setGlowSpill(amount) {
  glowSpill.strength.value = amount * BLOOM.strength;
  glowSpill.threshold.value = BLOOM.duskThreshold + (BLOOM.threshold - BLOOM.duskThreshold) * amount * amount;
}
export function renderWithGlow() { glowPipeline.render(); }

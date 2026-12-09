import * as THREE from "three/webgpu";
import { vec2, uv, texture } from "three/tsl";
import { WORLD } from "../config/grid.js";
import { scene } from "../render/renderer.js";
import { sandTexture } from "../sand/paintSand.js";

export const sandMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true });
export const sandUV = vec2(uv().x, uv().y.oneMinus());          // storage textures are read upside down
export const sandSample = texture(sandTexture, sandUV);
sandMaterial.colorNode = sandSample.rgb;
sandMaterial.opacityNode = sandSample.a;
export const sandSheet = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.width, WORLD.height), sandMaterial);
sandSheet.position.y = WORLD.bottom + WORLD.height / 2;
scene.add(sandSheet);

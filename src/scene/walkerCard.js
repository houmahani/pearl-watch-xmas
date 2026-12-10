import * as THREE from "three/webgpu";
import { texture, screenUV } from "three/tsl";
import { walkerLayer } from "../draw/overlay.js";
import { scene } from "../render/renderer.js";
import { screenToWorld } from "../world/screenMapping.js";

const INK_THRESHOLD = 0.05;   // fainter than this, the layer is see-through and hides nothing

// the walker's layer as a sheet in the 3D scene, at the walker's depth: the tree's dots and glow in front cover it, the ones behind are hidden by it
const walkerTexture = new THREE.CanvasTexture(walkerLayer);
walkerTexture.colorSpace = THREE.SRGBColorSpace;
walkerTexture.flipY = false;
const walkerMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true, alphaTest: INK_THRESHOLD });
const walkerInk = texture(walkerTexture, screenUV);
walkerMaterial.colorNode = walkerInk.rgb;
walkerMaterial.opacityNode = walkerInk.a;
export const walkerCard = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), walkerMaterial);
walkerCard.frustumCulled = false;
walkerCard.renderOrder = -0.2;   // before the glow and the dots, so they test against its depth
walkerCard.visible = false;
scene.add(walkerCard);

// stretches the sheet over the whole screen at this depth, so the layer lands exactly where it was drawn
export function showWalkerCard(worldZ) {
  const corners = [[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].map(([screenX, screenY]) => screenToWorld(screenX, screenY, worldZ));
  const xs = corners.map((corner) => corner.x), ys = corners.map((corner) => corner.y);
  walkerCard.position.set((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, worldZ);
  walkerCard.scale.set(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
  walkerCard.visible = true;
  walkerTexture.needsUpdate = true;
}
export function hideWalkerCard() { walkerCard.visible = false; }
// the layer changed size: the GPU copy is made again
export function refitWalkerCard() { walkerTexture.dispose(); }

import * as THREE from "three/webgpu";
import { GRID, WORLD } from "../config/grid.js";
import { camera } from "../render/renderer.js";

// world ↔ screen ↔ cell conversions, through the real camera (it looks up at the shape)
const projected = new THREE.Vector3();
const rayDirection = new THREE.Vector3();
export function worldToScreen(worldX, worldY, worldZ = 0) {
  projected.set(worldX, worldY, worldZ).project(camera);
  return { x: (projected.x + 1) / 2 * innerWidth, y: (1 - projected.y) / 2 * innerHeight };
}
// where the line of sight through this screen point meets a plane facing the camera (the grains' plane by default, z = 0)
export function screenToWorld(screenX, screenY, planeZ = 0) {
  rayDirection.set(screenX / innerWidth * 2 - 1, 1 - screenY / innerHeight * 2, 0.5).unproject(camera).sub(camera.position);
  const distance = (planeZ - camera.position.z) / rayDirection.z;
  return { x: camera.position.x + rayDirection.x * distance, y: camera.position.y + rayDirection.y * distance };
}
export const worldToCell = (world) => ({
  x: (world.x + WORLD.width / 2) / WORLD.width * GRID.width,
  y: (WORLD.bottom + WORLD.height - world.y) / WORLD.height * GRID.height,
});
export function cellToScreen(cellX, cellY) {
  return worldToScreen(cellX / GRID.width * WORLD.width - WORLD.width / 2, WORLD.bottom + WORLD.height - cellY / GRID.height * WORLD.height);
}
export const groundScreenY = () => cellToScreen(0, GRID.height).y;
// the column under this screen x, read along the ground line
export const screenXToCell = (screenX) => worldToCell(screenToWorld(screenX, groundScreenY())).x;

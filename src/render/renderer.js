import * as THREE from "three/webgpu";
import { PALETTE } from "../config/look.js";
import { view } from "../world/view.js";

export const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(new THREE.Color(PALETTE.paper));
document.body.prepend(renderer.domElement);
await renderer.init();

export const scene = new THREE.Scene();
// perspective camera placed so the z = 0 plane is framed exactly like before (2 units tall):
// the ground, the elves and the sand rules don't change, but the star now has real depth
export const CAMERA_DISTANCE = 4;
export const camera = new THREE.PerspectiveCamera(2 * Math.atan(1 / CAMERA_DISTANCE) * 180 / Math.PI, innerWidth / innerHeight, 0.1, 100);   // far limit: past the end of the floor
camera.position.z = CAMERA_DISTANCE;
// zooms out on narrow windows so the whole grid stays on screen
export function fitCamera() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.zoom = 1 / view.halfHeight;
  camera.updateProjectionMatrix();
}
fitCamera();

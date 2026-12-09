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
// perspective camera: at zoom 1 the z = 0 plane (the grains) shows 2 units tall
export const CAMERA_DISTANCE = 2.5;   // close, with a wide lens: stronger perspective, the shape towers
export const camera = new THREE.PerspectiveCamera(2 * Math.atan(1 / CAMERA_DISTANCE) * 180 / Math.PI, innerWidth / innerHeight, 0.1, 100);   // far limit: past the end of the floor
camera.position.z = CAMERA_DISTANCE;
// a low camera looking up at the shape, framed by view (zooms out on narrow windows)
export function fitCamera() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.zoom = 1 / view.halfHeight;
  camera.position.set(0, view.eyeY, CAMERA_DISTANCE);
  camera.lookAt(0, view.lookY, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
fitCamera();

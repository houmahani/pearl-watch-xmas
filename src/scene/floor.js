import * as THREE from "three/webgpu";
import { uniform, float, uv, pow, mix, smoothstep, color } from "three/tsl";
import { GRID, WORLD } from "../config/grid.js";
import { starGeometry } from "../star/starGeometry.js";
import { FLOOR } from "../config/look.js";
import { CAMERA_DISTANCE, scene } from "../render/renderer.js";

// the floor starts just in front of the camera, so no bare paper shows along the bottom edge
const FLOOR_FRONT_Z = CAMERA_DISTANCE - 0.15;
export const floorMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
// How far each point of the floor looks: on screen, its height above the horizon shrinks like 1 / distance.
// So we fade by 1 / distance: the fade then spreads evenly on screen instead of piling up at the horizon.
export const floorDistanceFade = uniform(FLOOR.distanceFade);
export const distanceFromCamera = float(CAMERA_DISTANCE - FLOOR_FRONT_Z).add(uv().y.mul(FLOOR.depth));   // uv.y: 0 front edge → 1 far end
export const nearness = float(1).div(distanceFromCamera);                                     // 0.25 at our feet → ~0.02 at the horizon
export const towardsHorizon = smoothstep(float(0.25), float(0.02).add(floorDistanceFade.mul(0.05)), nearness);
floorMaterial.colorNode = mix(color(FLOOR.tone), color(FLOOR.horizonTone), towardsHorizon);
// melts into the paper over the last stretch before the horizon: no hard line
floorMaterial.opacityNode = smoothstep(float(0.022), float(0.09), nearness).mul(smoothstep(float(0), float(0.002), uv().y)).mul(0.95);
export const floorSheet = new THREE.Mesh(new THREE.PlaneGeometry(60, FLOOR.depth), floorMaterial);
floorSheet.rotation.x = -Math.PI / 2;                       // lie flat
floorSheet.position.set(0, WORLD.bottom - 0.002, FLOOR_FRONT_Z - FLOOR.depth / 2);   // from just in front of the camera to far behind
floorSheet.renderOrder = -0.5;
floorSheet.visible = FLOOR.show;
scene.add(floorSheet);

// the shadow: a soft warm oval under the star; fainter and wider the higher the star floats
export const shadowStrength = uniform(FLOOR.shadow);
export const shadowMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
export const shadowDistance = uv().sub(0.5).mul(2).length();       // 0 in the middle, 1 at the rim
shadowMaterial.colorNode = color(FLOOR.shadowColour);
shadowMaterial.opacityNode = pow(float(1).sub(smoothstep(float(0), float(1), shadowDistance)), float(1.8)).mul(shadowStrength);
export const starShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMaterial);
starShadow.rotation.x = -Math.PI / 2;
export const starWorldWidth = starGeometry().width / GRID.width * WORLD.width;
starShadow.scale.set(starWorldWidth * FLOOR.shadowWidth, starWorldWidth * FLOOR.shadowDepth, 1);   // (scale.y is depth once it lies flat)
starShadow.position.set(0, WORLD.bottom - 0.001, 0);
starShadow.renderOrder = -0.4;
scene.add(starShadow);

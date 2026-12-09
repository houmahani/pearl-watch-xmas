import * as THREE from "three/webgpu";
import { uniform, vec2, hash, uv, color } from "three/tsl";
import { PALETTE, PAPER } from "../config/look.js";
import { scene } from "../render/renderer.js";

export const paperGrain = uniform(PAPER.grain);
export const paperFibres = uniform(PAPER.fibres);
export const paperMaterial = new THREE.MeshBasicNodeMaterial({ depthWrite: false });
export const paperPixel = uv().mul(vec2(3000, 2000)).floor();                     // one random value per tiny square
export const fineGrain = hash(paperPixel.x.add(paperPixel.y.mul(7919))).sub(0.5);
// fibres: long thin streaks on a diagonal, like the reference paper
export const fibreCoordinate = uv().mul(vec2(260, 9)).add(vec2(uv().y.mul(40), 0));
export const fibreCell = fibreCoordinate.floor();
export const fibres = hash(fibreCell.x.add(fibreCell.y.mul(613))).sub(0.5);
paperMaterial.colorNode = color(PALETTE.paper).add(fineGrain.mul(paperGrain)).add(fibres.mul(paperFibres));
export const paperSheet = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), paperMaterial);
paperSheet.position.z = -2;
paperSheet.renderOrder = -1;
scene.add(paperSheet);

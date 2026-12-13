import * as THREE from "three/webgpu";
import { uv, float, vec2, sin, hash, fract, time, mix, smoothstep, color, exp, positionWorld, max } from "three/tsl";
import { GRID, WORLD } from "../config/grid.js";
import { SNOW } from "../config/snow.js";
import { scene } from "../render/renderer.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { eveningLight } from "../evening/eveningLight.js";

const GROUND = SNOW.ground;
const SHEET_WIDTH = 12, SHEET_HEIGHT = 2;   // world units: wider and deeper than the screen ever shows
const TRUNK_X = treeGeometry().centreX / GRID.width * WORLD.width - WORLD.width / 2;

// The snow lying on the ground, below the ground line: it settles over the evening, a soft bumpy top, bluish at night and lit near the tree, with glints.
const snowMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
const worldX = positionWorld.x, worldY = positionWorld.y;
const bumps = sin(worldX.mul(GROUND.bumpWaves)).add(sin(worldX.mul(GROUND.bumpWaves * 2.3).add(1.7)).mul(0.5)).mul(GROUND.bumps);
const surface = float(WORLD.bottom + GROUND.rise).add(bumps).mul(eveningLight.snowCover).add(float(WORLD.bottom).mul(float(1).sub(eveningLight.snowCover)));
const belowTop = surface.sub(worldY);
const topEdge = smoothstep(float(-0.003), float(0.004), belowTop);
const deepFade = float(1).sub(smoothstep(float(0), float(GROUND.depth), belowTop).mul(0.35));
// by day: pale snow taking the sky's colour (so it darkens with the evening), a little shade lower down; at night: deep blue, lit by the tree near its foot
const dayColour = mix(mix(eveningLight.skyHorizon, color(GROUND.day), GROUND.dayWhiteness), color(GROUND.dayShade), smoothstep(float(0), float(GROUND.depth), belowTop).mul(0.5));
const nearTree = exp(worldX.sub(TRUNK_X).div(0.9).pow(2).negate()).mul(exp(belowTop.div(0.25).negate()));
const nightColour = mix(mix(color(GROUND.night), color(GROUND.nightNear), exp(belowTop.div(0.15).negate())), color(GROUND.nightLight), nearTree.mul(0.45));
// glints: a few tiny squares twinkle, brighter at night (they bloom)
const square = uv().mul(vec2(...GROUND.sparkleGrid)).floor();
const glintRoll = hash(square.x.add(square.y.mul(1931)));
const twinkle = max(sin(time.mul(GROUND.sparkleSpeed).mul(fract(glintRoll.mul(77)).add(0.4)).add(glintRoll.mul(500))), float(0)).pow(6);
const glint = glintRoll.lessThan(GROUND.sparkleShare).select(twinkle, float(0)).mul(smoothstep(float(0.002), float(0.02), belowTop));
const snowColour = mix(dayColour, nightColour, eveningLight.glow).add(color(GROUND.sparkleColour).mul(glint).mul(mix(float(0.6), float(GROUND.sparkleNight), eveningLight.glow)));
snowMaterial.colorNode = snowColour;
snowMaterial.opacityNode = topEdge.mul(deepFade).mul(eveningLight.snowCover.mul(4).min(1));
snowMaterial.alphaTestNode = float(-1);
export const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(SHEET_WIDTH, SHEET_HEIGHT), snowMaterial);
snowGround.position.set(0, WORLD.bottom + GROUND.rise - SHEET_HEIGHT / 2 + 0.05, 0.02);
snowGround.renderOrder = -0.3;   // over the tree's shadow, under the glow and the dots
snowGround.frustumCulled = false;
scene.add(snowGround);

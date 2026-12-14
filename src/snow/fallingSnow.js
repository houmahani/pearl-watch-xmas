import * as THREE from "three/webgpu";
import { instancedArray, instanceIndex, positionLocal, uv, vec3, float, sin, fract, smoothstep, time, mix, color } from "three/tsl";
import { WORLD } from "../config/grid.js";
import { SNOW } from "../config/snow.js";
import { scene } from "../render/renderer.js";
import { eveningLight } from "../evening/eveningLight.js";
import { useGlowBlend } from "../evening/glowBlend.js";
import { buildSnowflakes } from "./buildSnowflakes.js";
import { stormWind } from "../weather/gust.js";
import { STORM } from "../config/weather.js";
import { tremorShake } from "../globe/tremor.js";
import { GLOBE } from "../config/globe.js";
import { extraSnow } from "../wonders/firstSnow.js";

// Soft snow falling in depth, more as the evening goes on: far flakes small and crisp, near ones big and blurred.
const FALLING = SNOW.falling;
const flake = instancedArray(buildSnowflakes(), "vec4").element(instanceIndex);   // x, z, size, roll
const roll = flake.w;
const fallSeconds = mix(float(FALLING.fallSeconds[0]), float(FALLING.fallSeconds[1]), fract(roll.mul(17.3)));
const along = fract(time.div(fallSeconds).add(roll));
const fallY = mix(float(FALLING.top), float(WORLD.bottom), along);
const swayX = sin(time.mul(FALLING.swaySpeed).add(roll.mul(40))).mul(FALLING.sway).add(stormWind.mul(STORM.windCells).mul(along.add(0.3)));   // a storm blows it sideways
const nearness = smoothstep(float(FALLING.nearFrom), float(FALLING.z[1]), flake.y);
const softness = mix(float(0.12), float(FALLING.nearBlur), nearness);
// only a share of the flakes falls, as much as the evening asks; each shows softly at the top and melts into the ground
const falling = fract(roll.mul(91.7)).lessThan(eveningLight.snowfall.add(extraSnow).add(stormWind.abs().mul(STORM.snowfall)).add(tremorShake.mul(GLOBE.snowSwirl))).select(float(1), float(0));
const ends = smoothstep(float(0), float(0.05), along).mul(float(1).sub(smoothstep(float(0.93), float(1), along)));
const opacity = float(1).sub(smoothstep(float(0.5).sub(softness), float(0.5), uv().sub(0.5).length()))
  .mul(mix(float(FALLING.opacity[0]), float(FALLING.opacity[1]), fract(roll.mul(5.1)))).mul(falling).mul(ends).mul(float(1).sub(nearness.mul(0.4)));

const snowMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
snowMaterial.positionNode = vec3(flake.x.add(swayX), fallY, flake.y).add(vec3(positionLocal.xy.mul(flake.z), 0));
useGlowBlend(snowMaterial, mix(color(FALLING.day), color(FALLING.night), eveningLight.glow), opacity, eveningLight.glow.mul(FALLING.nightGlow));
export const fallingSnow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), snowMaterial, FALLING.count);
fallingSnow.frustumCulled = false;
fallingSnow.renderOrder = 3;
scene.add(fallingSnow);

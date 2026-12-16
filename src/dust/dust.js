import * as THREE from "three/webgpu";
import { instancedArray, instanceIndex, positionLocal, uv, vec3, float, sin, fract, smoothstep, step, time, PI, mix, color } from "three/tsl";
import { scene } from "../render/renderer.js";
import { buildDustLayout } from "./buildDustLayout.js";
import { eveningLight } from "../evening/eveningLight.js";
import { liftForNight } from "../evening/nightLift.js";
import { NIGHT_LIGHT } from "../config/evening.js";
import { DUST } from "../config/look.js";
import { useGlowBlend } from "../evening/glowBlend.js";

const FALL_SHARE = 0.7;   // share of its cycle a falling grain spends falling; it then rests on the ground and fades

// the dust: around the shape, in the foreground, on the ground, and the odd grain falling; the sand game doesn't touch it
const layout = buildDustLayout();
const places = instancedArray(layout.places, "vec4").element(instanceIndex);
const colours = instancedArray(layout.colours, "vec4").element(instanceIndex);
const motion = instancedArray(layout.motion, "vec4").element(instanceIndex);
const falls = instancedArray(layout.falls, "vec4").element(instanceIndex);
const phase = motion.x, softness = motion.y, drift = motion.z, speed = motion.w;
const isFalling = falls.x, fallDistance = falls.y, fallSeconds = falls.z, fallSway = falls.w;

const wander = vec3(sin(time.mul(speed).add(phase)).mul(drift), sin(time.mul(speed).mul(0.7).add(phase.mul(1.7))).mul(drift), float(0));
// a falling grain: down with a sway, then rest; it shows up softly and fades at the end of its cycle
const cycle = fract(time.div(fallSeconds).add(phase.div(PI.mul(2))));
const fallen = smoothstep(float(0), float(FALL_SHARE), cycle);
const fallOffset = vec3(sin(cycle.mul(PI.mul(5)).add(phase)).mul(fallSway).mul(float(1).sub(fallen)), fallen.mul(fallDistance).negate(), float(0)).mul(isFalling);
const fallVisibility = smoothstep(float(0), float(0.04), cycle).mul(float(1).sub(smoothstep(float(0.85), float(1), cycle)));

const dustMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
dustMaterial.positionNode = places.xyz.add(wander).add(fallOffset).add(vec3(positionLocal.xy.mul(places.w), 0));
const dustOpacity = float(1).sub(smoothstep(float(0.5).sub(softness), float(0.5), uv().sub(0.5).length()))
  .mul(colours.a).mul(isFalling.mul(fallVisibility).add(float(1).sub(isFalling)))
  .mul(mix(float(1), float(DUST.skyAtNight), step(float(layout.skyFrom), float(instanceIndex)).mul(eveningLight.dust)));   // the sky motes fade at night
// at night the dust catches the light
const nightDustColour = mix(colours.rgb, color(NIGHT_LIGHT.dustTint), eveningLight.dust.mul(NIGHT_LIGHT.dustTintShare));
useGlowBlend(dustMaterial, liftForNight(nightDustColour, eveningLight.dust), dustOpacity, eveningLight.dust);

export const dust = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), dustMaterial, layout.count);
dust.frustumCulled = false;
dust.renderOrder = 2;
scene.add(dust);

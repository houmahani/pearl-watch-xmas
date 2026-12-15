import { treeDispersed } from "../rebuild/rebuildUniforms.js";
import * as THREE from "three/webgpu";
import { uniform, float, uv, exp, mix, color, select } from "three/tsl";
import { GRID, WORLD } from "../config/grid.js";
import { GROUND_SHADOW } from "../config/look.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { scene } from "../render/renderer.js";
import { eveningLight } from "../evening/eveningLight.js";
import { useGlowBlend } from "../evening/glowBlend.js";

const GEOMETRY = treeGeometry();
const TRUNK_X = GEOMETRY.centreX / GRID.width * WORLD.width - WORLD.width / 2;
const BASE_HALF_WIDTH = GEOMETRY.width / 2 / GRID.width * WORLD.width;
const FADED_OUT = 3;   // how many falloffs the sheet reaches past each shadow, so its edges never show
const CARD_HALF_WIDTH = BASE_HALF_WIDTH * Math.max(GROUND_SHADOW.contactWidth * FADED_OUT, GROUND_SHADOW.castShift + GROUND_SHADOW.castLength * FADED_OUT);
const BELOW_GROUND = GROUND_SHADOW.below * FADED_OUT;
const CARD_HEIGHT = BELOW_GROUND + GROUND_SHADOW.above * FADED_OUT;

// The camera stands almost on the ground, so a shadow lying flat would be a hairline: it is an upright sheet on the ground line instead, behind the dots.
export const shadowStrength = uniform(GROUND_SHADOW.strength);
const shadowMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
const across = uv().x.sub(0.5).mul(CARD_HALF_WIDTH * 2 / BASE_HALF_WIDTH);   // in base half widths, 0 at the trunk
const up = uv().y.mul(CARD_HEIGHT).sub(BELOW_GROUND);                        // world units above the ground line
const reach = select(up.lessThan(0), float(GROUND_SHADOW.below), float(GROUND_SHADOW.above));
const contact = exp(across.div(GROUND_SHADOW.contactWidth).pow(2).negate()).mul(exp(up.div(reach).pow(2).negate())).mul(GROUND_SHADOW.contact);
const alongCast = across.sub(GROUND_SHADOW.castShift).div(GROUND_SHADOW.castLength);
const cast = exp(alongCast.pow(2).negate()).mul(exp(up.div(GROUND_SHADOW.castThickness).pow(2).negate())).mul(GROUND_SHADOW.cast);
const shadowColour = mix(color(GROUND_SHADOW.contactColour), color(GROUND_SHADOW.castColour), cast.div(contact.add(cast).max(0.0001)));
// by day a shadow, at night the tree's light pooled on the ground
const pooledLight = mix(shadowColour, color(GROUND_SHADOW.nightLight), eveningLight.shadowLight);
useGlowBlend(shadowMaterial, pooledLight, contact.add(cast).min(1).mul(shadowStrength).mul(treeDispersed.oneMinus()), eveningLight.shadowLight);
export const groundShadow = new THREE.Mesh(new THREE.PlaneGeometry(CARD_HALF_WIDTH * 2, CARD_HEIGHT), shadowMaterial);
groundShadow.position.set(TRUNK_X, WORLD.bottom - BELOW_GROUND + CARD_HEIGHT / 2, 0);
groundShadow.frustumCulled = false;
groundShadow.renderOrder = -0.4;   // under the glow and the dots
scene.add(groundShadow);

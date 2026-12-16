import * as THREE from "three/webgpu";
import { uniform, vec2, hash, uv, color, float, mix, smoothstep, positionWorld, exp } from "three/tsl";
import { PAPER } from "../config/look.js";
import { skyWithStars } from "../evening/nightSky.js";
import { addSkyWashes } from "./skyWashes.js";
import { NIGHT_LIGHT } from "../config/evening.js";
import { eveningLight } from "../evening/eveningLight.js";
import { GRID, WORLD } from "../config/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { scene } from "../render/renderer.js";

const GEOMETRY = treeGeometry();
// the tree's heart in world units, pushed back to the paper's depth (the paper sits behind, so it looks larger there)
const TREE_CENTRE = vec2(GEOMETRY.centreX / GRID.width * WORLD.width - WORLD.width / 2, WORLD.bottom + WORLD.height - GEOMETRY.centreY / GRID.height * WORLD.height);
const PAPER_DEPTH_SCALE = 1.8;
const PAPER_WIDTH = 12, PAPER_HEIGHT = 24;   // world units: tall enough for a phone held upright
const GRAIN_SQUARES_PER_UNIT = 250;
const FIBRES_PER_UNIT = vec2(260 / 12, 9 / 8), FIBRE_SLANT = 5;
const paperPlace = uv().mul(vec2(PAPER_WIDTH, PAPER_HEIGHT));                    // where on the paper, in world units

export const paperGrain = uniform(PAPER.grain);
export const paperFibres = uniform(PAPER.fibres);
export const paperMaterial = new THREE.MeshBasicNodeMaterial({ depthWrite: false });
export const paperPixel = paperPlace.mul(GRAIN_SQUARES_PER_UNIT).floor();                     // one random value per tiny square
export const fineGrain = hash(paperPixel.x.add(paperPixel.y.mul(3001))).sub(0.5);   // 3001: one more than the squares in a row
// fibres: long thin streaks on a diagonal, like the reference paper
export const fibreCoordinate = paperPlace.mul(FIBRES_PER_UNIT).add(vec2(paperPlace.y.mul(FIBRE_SLANT), 0));
export const fibreCell = fibreCoordinate.floor();
export const fibres = hash(fibreCell.x.add(fibreCell.y.mul(613))).sub(0.5);
// the air around the tree, on the evening's sky: its warm light spreads behind it, a soft dusk gathers towards the edges, an icy mist lies low on the right
const fromTree = positionWorld.xy.div(PAPER_DEPTH_SCALE).sub(TREE_CENTRE).div(vec2(PAPER.haloWidth, PAPER.haloHeight));
const halo = exp(fromTree.dot(fromTree).negate()).mul(PAPER.haloStrength);
const dusk = smoothstep(float(PAPER.duskFrom), float(PAPER.duskTo), fromTree.length()).mul(PAPER.duskStrength);
const lowRight = smoothstep(float(0.2), float(1.4), fromTree.x).mul(smoothstep(float(-0.2), float(0.9), fromTree.y.negate())).mul(PAPER.mistStrength);
const air = mix(mix(mix(addSkyWashes(skyWithStars), color(PAPER.dusk), dusk), color(PAPER.mist), lowRight), color(PAPER.halo), halo);
// at night the tree spreads a violet light on the sky behind it
const nightFromTree = positionWorld.xy.div(PAPER_DEPTH_SCALE).sub(TREE_CENTRE).div(vec2(NIGHT_LIGHT.haloWidth, NIGHT_LIGHT.haloHeight));
const nightHalo = exp(nightFromTree.dot(nightFromTree).negate()).mul(NIGHT_LIGHT.haloStrength).mul(eveningLight.glow);
const litAir = mix(air, color(NIGHT_LIGHT.halo), nightHalo);
paperMaterial.colorNode = litAir.add(fineGrain.mul(paperGrain)).add(fibres.mul(paperFibres));
export const paperSheet = new THREE.Mesh(new THREE.PlaneGeometry(PAPER_WIDTH, PAPER_HEIGHT), paperMaterial);
paperSheet.position.z = -2;
paperSheet.renderOrder = -1;
scene.add(paperSheet);

import * as THREE from "three/webgpu";
import { uniform, uint, float, select } from "three/tsl";
import { GRID } from "../config/grid.js";
import { REBUILD } from "../config/rebuild.js";
import { treeGeometry } from "../tree/treeGeometry.js";

export const ZONES = 4;   // 0 top, 1 left, 2 middle, 3 right
// each part of the tree: how far back it is (progress), through whose hands its grains fly (control, cells), whose they become (maker),
// and the helper who takes a share of those still to come (second…, from its progress at that moment)
const makeZone = () => ({
  progress: uniform(0), control: uniform(new THREE.Vector2()), maker: uniform(0, "uint"),
  secondControl: uniform(new THREE.Vector2()), secondMaker: uniform(0, "uint"), secondFrom: uniform(2), secondShare: uniform(0),
});
export const zoneUniforms = Array.from({ length: ZONES }, makeZone);
export const rebuildActive = uniform(0);
export const treeDispersed = uniform(0);   // 0 the tree whole … 1 all in the cloud: the glow and the shadow fade with it
export const rebuildDelta = uniform(0);
export const burstOrigin = uniform(new THREE.Vector2());
export const handCell = uniform(new THREE.Vector2(-9999, -9999));
export const handVelocity = uniform(new THREE.Vector2());   // cells/s

const shape = treeGeometry();
const topLine = shape.topTip.y + (GRID.height - shape.topTip.y) * REBUILD.zones.topShare;
const sideHalf = shape.width * REBUILD.zones.sideShare;
export const ZONE_LINES = { top: topLine, left: shape.centreX - sideHalf, right: shape.centreX + sideHalf };
// which part of the tree a cell belongs to
export const zoneOf = (cellX, cellY) => select(cellY.lessThan(float(topLine)), uint(0),
  select(cellX.lessThan(float(ZONE_LINES.left)), uint(1), select(cellX.lessThan(float(ZONE_LINES.right)), uint(2), uint(3))));
// one of the four parts' values, for this zone
export const pickZone = (zone, read) => zoneUniforms.slice(1).reduce((value, zoneUniform, index) => select(zone.equal(uint(index + 1)), read(zoneUniform), value), read(zoneUniforms[0]));

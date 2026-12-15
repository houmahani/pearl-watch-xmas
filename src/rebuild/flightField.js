import { Fn, If, instanceIndex, instancedArray, uint, float, vec2, vec4, hash, select, sin, cos, time, mix } from "three/tsl";
import { CELL, GRID } from "../config/grid.js";
import { REBUILD } from "../config/rebuild.js";
import { cellCount, cells, homeLooks, homeMask } from "../sand/grid.js";
import { withMaker } from "../sand/workLedger.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { burstOrigin, handCell, handVelocity, rebuildDelta, zoneOf } from "./rebuildUniforms.js";
import { REBUILD_ROLLS, whoseGrain } from "./flightPath.js";

// Every grain of the tree in flight: where it is from its home (xy, cells) and how fast it goes (zw, cells/s).
export const flight = instancedArray(cellCount, "vec4");
const shape = treeGeometry();
const isHeldCell = (cell) => cell.bitAnd(uint(3)).equal(uint(CELL.held));
// each grain feels the hand from its own distance, so the stirred cloud has no edge
const handReach = (index) => hash(index.add(uint(911))).mul(REBUILD.hand.reachSpread).add(1 - REBUILD.hand.reachSpread / 2).mul(REBUILD.hand.radius);
const cellPosition = () => vec2(float(instanceIndex.mod(uint(GRID.width))), float(instanceIndex.div(uint(GRID.width))));

// the crash: each grain of the tree flies off away from where it was hit, a little up, each at its own speed
export const burstFlight = Fn(() => {
  const away = cellPosition().sub(burstOrigin);
  const direction = away.div(away.length().max(1)).add(vec2(hash(instanceIndex).sub(0.5), hash(instanceIndex.add(uint(77))).sub(0.5)).mul(1.2));
  const speed = hash(instanceIndex.add(uint(313))).mul(REBUILD.burstSpeed[1] - REBUILD.burstSpeed[0]).add(REBUILD.burstSpeed[0]);
  const velocity = direction.normalize().mul(speed).sub(vec2(0, REBUILD.burstLift));
  flight.element(instanceIndex).assign(select(isHeldCell(cells.element(instanceIndex)), vec4(0, 0, velocity.x, velocity.y), vec4(0)));
})().compute(cellCount);

// the fallen grains rise too: each spot of the tree still empty gets its grain back, flying up from the snow below it, and the snow is swept clean
export const gatherFallen = Fn(() => {
  const cell = cells.element(instanceIndex);
  const isHome = homeMask.element(instanceIndex).equal(uint(1));
  If(isHome.and(isHeldCell(cell).not()), () => {
    const fromSnow = float(GRID.height - 1).sub(cellPosition().y);
    const aside = hash(instanceIndex.add(uint(1201))).sub(0.5).mul(REBUILD.fallenSpread);
    const rise = hash(instanceIndex.add(uint(1301))).mul(REBUILD.fallenRise[1] - REBUILD.fallenRise[0]).add(REBUILD.fallenRise[0]);
    cell.assign(homeLooks.element(instanceIndex).bitOr(uint(CELL.held)));
    flight.element(instanceIndex).assign(vec4(aside, fromSnow, aside.mul(0.5).negate(), rise.negate()));
  }).ElseIf(cell.bitAnd(uint(3)).equal(uint(CELL.loose)), () => { cell.assign(uint(0)); });
})().compute(cellCount);

// the cloud: it turns slowly round the tree, never drifts too far, slows down, and swirls round the hand
export const driftFlight = Fn(() => {
  If(isHeldCell(cells.element(instanceIndex)), () => {
    const state = flight.element(instanceIndex);
    const position = cellPosition().add(state.xy);
    const fromCentre = position.sub(vec2(shape.centreX, shape.centreY));
    const distance = fromCentre.length().max(1);
    const velocity = state.zw.toVar();
    velocity.addAssign(vec2(fromCentre.y.negate(), fromCentre.x).mul(REBUILD.swirl).mul(rebuildDelta));
    const churn = position.mul(REBUILD.turbulenceScale);   // slow eddies, so the cloud keeps moving
    velocity.addAssign(vec2(sin(churn.y.add(time.mul(0.7))), cos(churn.x.add(time.mul(0.9)))).mul(REBUILD.turbulence).mul(rebuildDelta));
    const reach = float(shape.outerRadius * REBUILD.cloudReach);
    velocity.subAssign(fromCentre.div(distance).mul(distance.sub(reach).max(0)).mul(REBUILD.cloudPull).mul(rebuildDelta));
    velocity.subAssign(fromCentre.mul(REBUILD.centrePull).mul(rebuildDelta));
    const belowFloor = position.y.sub(GRID.height - REBUILD.floorMargin).max(0);   // it lifts off the ground
    velocity.y.subAssign(belowFloor.mul(REBUILD.floorPush).mul(rebuildDelta));
    const fromHand = position.sub(handCell);
    const handDistance = fromHand.length().max(1);
    const handFeel = float(1).sub(handDistance.div(handReach(instanceIndex))).max(0).pow(1.5);
    velocity.assign(mix(velocity, handVelocity.mul(REBUILD.hand.carry), handFeel.mul(REBUILD.hand.follow).mul(rebuildDelta).min(1)));   // carried along with the hand
    velocity.addAssign(vec2(fromHand.y.negate(), fromHand.x).div(handDistance).mul(REBUILD.hand.swirl).sub(fromHand.div(handDistance).mul(REBUILD.hand.gather)).mul(handFeel).mul(rebuildDelta));   // and eddying round it
    velocity.mulAssign(float(1).sub(rebuildDelta.mul(REBUILD.drag)).max(0));
    state.assign(vec4(state.xy.add(velocity.mul(rebuildDelta)), velocity));
  });
})().compute(cellCount);

// all home: each grain is signed by whoever pulled it back (its part's elf, or the helper), and its flight cleared
export const signRebuild = Fn(() => {
  const cell = cells.element(instanceIndex);
  If(isHeldCell(cell), () => {
    const position = cellPosition();
    const zone = zoneOf(position.x, position.y);
    const maker = whoseGrain(zone, REBUILD_ROLLS(instanceIndex));
    If(maker.greaterThan(uint(0)), () => { cell.assign(withMaker(cell, maker)); });
  });
  flight.element(instanceIndex).assign(vec4(0));
})().compute(cellCount);

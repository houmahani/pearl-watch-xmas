import { uint, float, vec2, hash, clamp, select } from "three/tsl";
import { REBUILD } from "../config/rebuild.js";
import { pickZone, rebuildActive, treeDispersed, zoneOf } from "./rebuildUniforms.js";

// two rolls per grain: when it leaves within its part's stream, and whether it goes to the helper
export const REBUILD_ROLLS = (cellIndex) => ({ leave: hash(cellIndex.add(uint(4040))), share: hash(cellIndex.add(uint(5050))) });
// a grain still to come when the helper joined, within the helper's share
export const takesSecond = (zone, rolls) => rolls.leave.mul(REBUILD.spread).greaterThanEqual(pickZone(zone, (part) => part.secondFrom))
  .and(rolls.share.lessThan(pickZone(zone, (part) => part.secondShare)));

// whoever brings this grain back: its part's elf, or the helper
export const whoseGrain = (zone, rolls) => select(takesSecond(zone, rolls), pickZone(zone, (part) => part.secondMaker), pickZone(zone, (part) => part.maker));

// Where a grain is drawn, from its home (cells): in the cloud, then flying home through the raised hands of whoever pulls its part back.
export function computeRebuildOffset(cellX, cellY, cellIndex, stored) {
  const zone = zoneOf(cellX, cellY);
  const rolls = REBUILD_ROLLS(cellIndex);
  const progress = pickZone(zone, (part) => part.progress);
  const share = clamp(progress.sub(rolls.leave.mul(REBUILD.spread)).div(1 - REBUILD.spread), 0, 1);
  const eased = share.mul(share).mul(float(3).sub(share.mul(2)));
  const hands = select(takesSecond(zone, rolls), pickZone(zone, (part) => part.secondControl), pickZone(zone, (part) => part.control));
  // a curve from the cloud to home that passes through the hands halfway
  const through = hands.sub(vec2(cellX, cellY)).mul(2).sub(stored.mul(0.5));
  const left = float(1).sub(eased);
  const offset = stored.mul(left.mul(left)).add(through.mul(left.mul(eased).mul(2)));
  const active = rebuildActive.greaterThan(0.5);
  // a grain reads bigger in the cloud, and bigger still while it flies home
  const grow = share.mul(Math.PI).sin().mul(REBUILD.flightGrow).add(left.mul(treeDispersed).mul(REBUILD.cloudGrow));
  return { offset: select(active, offset, vec2(0)), grow: select(active, grow, float(0)) };
}

// during the rebuild each grain shows in the colour of whoever is bringing it back
export function computeRebuildMaker(cellX, cellY, cellIndex, ownMaker) {
  const zone = zoneOf(cellX, cellY);
  const rolls = REBUILD_ROLLS(cellIndex);
  const maker = whoseGrain(zone, rolls);
  return select(rebuildActive.greaterThan(0.5).and(maker.greaterThan(uint(0))), maker, ownMaker);
}

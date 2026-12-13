import { uniform, vec2, exp, float, step } from "three/tsl";
import { STAR } from "../config/pearls.js";
import { treeGeometry } from "../tree/treeGeometry.js";

// seconds since the star went up (negative before): a wave of light runs from it down through every dot on the GPU
export const starWave = uniform(-1000);
const TIP = treeGeometry().topTip;

// how much the wave lights this dot now (0–1), and the glow it leaves
export function computeStarWave(cellX, cellY) {
  const fromStar = vec2(cellX, cellY).sub(vec2(TIP.x, TIP.y)).length();
  const front = starWave.mul(STAR.waveSpeedCells);
  const passing = exp(fromStar.sub(front).div(STAR.waveWidthCells).pow(2).negate());
  const behind = step(fromStar, front).mul(STAR.afterglow).mul(exp(starWave.div(STAR.afterglowSeconds).negate()));   // a soft light left once it has passed
  return passing.add(behind).mul(starWave.greaterThan(float(0)).select(float(1), float(0)));
}

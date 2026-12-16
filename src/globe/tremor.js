import { uniform, sin, vec2, time } from "three/tsl";
import { EXPERIENCE } from "../config/experience.js";
import { GLOBE } from "../config/globe.js";
import { GRID } from "../config/grid.js";
import { initialTree } from "../sand/grid.js";
import { knockAt } from "../sand/knockAt.js";
import { rememberHole } from "../crew/holes.js";
import { triggerGasp } from "../crew/gasp.js";
import { hand } from "../visitor/handIntent.js";
import { noteBreakEvidence } from "../visitor/visitorBelief.js";
import { overlay } from "../draw/overlay.js";
import { fallDown } from "./fallDown.js";
import { feelFury } from "./shakeFury.js";

const ATTEMPTS = 20;

// The tremble: when it started, how strong (0–1), how many grains it has knocked; its strength now shakes the dots and the snow on the GPU.
export const tremor = { startedAt: -Infinity, strength: 0, knocksDone: 0, knocks: 0 };
export const tremorShake = uniform(0);

export function startTremor(seconds, strength) {
  if (EXPERIENCE.treeBreaks && feelFury(seconds, strength)) strength = 1;   // shaken too hard: the whole tree has come down, and everyone falls
  const running = seconds - tremor.startedAt < GLOBE.duration;
  if (running && strength <= tremor.strength) return;
  Object.assign(tremor, { startedAt: seconds, strength, knocksDone: 0, knocks: Math.round(GLOBE.knocks * strength) });
  triggerGasp(seconds);
  fallDown(seconds, strength);
  if (strength > GLOBE.hardAbove) noteBreakEvidence(GLOBE.breakingWorth * strength);
}

export function stepTremor(seconds) {
  const shaking = (seconds - tremor.startedAt) / GLOBE.duration;
  const strength = shaking < 0 || shaking > 1 ? 0 : tremor.strength * Math.sin(shaking * Math.PI) ** 0.6;
  tremorShake.value = strength;
  const jolt = () => (Math.random() - 0.5) * 2 * GLOBE.screenShake * strength;
  overlay.style.transform = strength > 0 ? `translate(${jolt()}px, ${jolt() / 2}px)` : "";
  if (strength <= 0) return;
  const due = Math.floor(shaking * tremor.knocks);
  for (; tremor.knocksDone < due; tremor.knocksDone++) knockSomewhere();
}

// a few grains somewhere on the tree, at random
function knockSomewhere() {
  if (hand.breaking) return;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const column = Math.floor(Math.random() * GRID.width), row = Math.floor(Math.random() * (GRID.height - 2));
    if (initialTree.homeMask[row * GRID.width + column] !== 1) continue;
    knockAt(column, row, GLOBE.knockRadius, { shakesPearls: EXPERIENCE.treeBreaks });   // the pearls hold on: a shake is a hidden delight, not a way to lose
    rememberHole(column, row);
    return;
  }
}

// how far this dot trembles (cells), its own way
export const computeTremor = (roll) => vec2(sin(time.mul(GLOBE.shakeSpeed).add(roll.mul(60))), sin(time.mul(GLOBE.shakeSpeed * 1.13).add(roll.mul(90)))).mul(tremorShake).mul(GLOBE.shakeCells);

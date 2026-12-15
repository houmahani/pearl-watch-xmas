import { DIRECTOR } from "../config/director.js";
import { THREATS } from "../threats/threats.js";
import { currentNight, run } from "./chapter.js";
import { magpies } from "../threats/magpie/magpies.js";
import { isQuiet, momentOn } from "./oneAtATime.js";
import { beatWaiting } from "./nightBeats.js";
import { game } from "./gameState.js";
import { health } from "./treeHealth.js";
import { showTip } from "./tip.js";
import { pearls } from "../pearls/pearls.js";

const somethingToSteal = () => pearls.some((pearl) => pearl.state === "hung");

const state = { taughtNight: -1, calmUntil: 0, nextAt: {}, breathed: false };

// a value set at pressure 0, 1 and 2 (a straight line between), and past 2 it keeps going: shorter waits, more at once
function along(values, pressure, grows) {
  if (pressure <= 1) return values[0] + (values[1] - values[0]) * pressure;
  if (pressure <= 2) return values[1] + (values[2] - values[1]) * (pressure - 1);
  return grows ? values[2] * pressure / 2 : values[2] * 2 / pressure;
}
// harder every night, and through each night; a streak of saves pushes too
export const pressureNow = () => Math.max(0, (currentNight().calm ? DIRECTOR.calmNight : run.nightIndex) * DIRECTOR.perNight + run.nudge) + game.nightHeld / DIRECTOR.rampSeconds + game.combo * DIRECTOR.streakPush;

// room tonight for this kind's magpies on top of those already in the air
export function roomForMagpies(kind) {
  const cap = DIRECTOR.magpiesAtOnce[run.nightIndex] ?? DIRECTOR.magpiesAtOnce.at(-1);
  return magpies.length + (DIRECTOR.magpiesPerStart[kind] ?? 1) <= cap;
}

// a breather: nothing new before then, and each threat's next time pushed past it
export function calmDirector(untilSeconds) {
  state.calmUntil = Math.max(state.calmUntil, untilSeconds);
  for (const kind in state.nextAt) state.nextAt[kind] = Math.max(state.nextAt[kind], untilSeconds + Math.random() * DIRECTOR.calmSpread);
}
export function resetDirector() { Object.assign(state, { taughtNight: -1, calmUntil: 0, nextAt: {}, breathed: false }); }

// Teaches tonight's new threat alone, then sends every known threat as often as the pressure asks, never more at once than it allows; a breather when the tree is low.
export function stepDirector(seconds) {
  if (state.taughtNight !== run.nightIndex) {
    if (game.nightHeld < DIRECTOR.teachAt) return;
    state.taughtNight = run.nightIndex;
    const night = currentNight();
    showTip(night.tip);
    const first = night.threats[0];
    if (THREATS[first]) { THREATS[first].start(seconds, true); state.calmUntil = seconds + DIRECTOR.teachCalm; }
    return;
  }
  if (seconds < state.calmUntil || momentOn(seconds) || beatWaiting()) return;   // nobody steals during time with the elves
  if (currentNight().bonding && !isQuiet(seconds)) return;   // a bonding night: one thing at a time
  // one breather each time the tree dips low (and again only once it has recovered)
  if (health.value < DIRECTOR.breatherBelow && !state.breathed) { state.breathed = true; state.calmUntil = seconds + DIRECTOR.breatherSeconds; return; }
  if (health.value > DIRECTOR.breatherBelow + 0.05) state.breathed = false;
  const pressure = pressureNow();
  for (const kind of currentNight().threats) {   // only tonight's own tricks, never the whole past at once
    const threat = THREATS[kind], pace = DIRECTOR.kinds[kind];
    if (!threat || !pace || game.nightHeld < (pace.from ?? 0)) continue;
    const slower = currentNight().bonding ? DIRECTOR.bondingSlowdown : 1;
    state.nextAt[kind] ??= seconds + along(pace.every, pressure, false) * slower * Math.random();
    if (seconds < state.nextAt[kind] || threat.underWay(seconds) >= Math.round(along(pace.max, pressure, true))) continue;
    if (kind.startsWith("magpie") && (!roomForMagpies(kind) || !somethingToSteal())) continue;   // never more magpies than tonight allows, never with no pearl up
    threat.start(seconds, false);
    state.nextAt[kind] = seconds + along(pace.every, pressure, false) * slower * (0.6 + Math.random() * 0.8);
  }
}

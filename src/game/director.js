import { DIRECTOR } from "../config/director.js";
import { THREATS } from "../threats/threats.js";
import { chapter, knownThreats } from "./chapter.js";
import { game } from "./gameState.js";
import { health } from "./treeHealth.js";
import { showTip } from "./tip.js";

const AMBIENT = ["flock", "gust"];   // the world's own events, every night
const state = { taught: false, calmUntil: 0, nextAt: {}, breathed: false };

// a value set at pressure 0, 1 and 2 (a straight line between), and past 2 it keeps going: shorter waits, more at once
function along(values, pressure, grows) {
  if (pressure <= 1) return values[0] + (values[1] - values[0]) * pressure;
  if (pressure <= 2) return values[1] + (values[2] - values[1]) * (pressure - 1);
  return grows ? values[2] * pressure / 2 : values[2] * 2 / pressure;
}
export const pressureNow = () => game.held / DIRECTOR.rampSeconds + game.combo * DIRECTOR.streakPush;

export function resetDirector() { Object.assign(state, { taught: false, calmUntil: 0, nextAt: {}, breathed: false }); }

// Teaches tonight's new threat alone, then sends every known threat as often as the pressure asks, never more at once than it allows; a breather when the tree is low.
export function stepDirector(seconds) {
  if (!state.taught) {
    if (game.held < DIRECTOR.teachAt) return;
    state.taught = true;
    state.calmUntil = seconds + DIRECTOR.teachCalm;
    if (chapter.threat && THREATS[chapter.threat]) { THREATS[chapter.threat].start(seconds, true); showTip(chapter.tip); }
    return;
  }
  if (seconds < state.calmUntil) return;
  // one breather each time the tree dips low (and again only once it has recovered)
  if (health.value < DIRECTOR.breatherBelow && !state.breathed) { state.breathed = true; state.calmUntil = seconds + DIRECTOR.breatherSeconds; return; }
  if (health.value > DIRECTOR.breatherBelow + 0.05) state.breathed = false;
  const pressure = pressureNow();
  for (const kind of [...knownThreats, ...AMBIENT]) {
    const threat = THREATS[kind], pace = DIRECTOR.kinds[kind];
    if (!threat || !pace) continue;
    state.nextAt[kind] ??= seconds + along(pace.every, pressure, false) * Math.random();
    if (seconds < state.nextAt[kind] || threat.underWay(seconds) >= Math.round(along(pace.max, pressure, true))) continue;
    threat.start(seconds, false);
    state.nextAt[kind] = seconds + along(pace.every, pressure, false) * (0.6 + Math.random() * 0.8);
  }
}

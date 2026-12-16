import { briefingOn } from "./briefTheCrew.js";
import { DIRECTOR } from "../config/director.js";
import { THREATS } from "../threats/threats.js";
import { currentNight, run, nightLength } from "./chapter.js";
import { magpies, scatterMagpies } from "../threats/magpie/magpies.js";
import { isQuiet, momentOn } from "./oneAtATime.js";
import { beatWaiting } from "./nightBeats.js";
import { game } from "./gameState.js";
import { health } from "./treeHealth.js";
import { showTip } from "./tip.js";
import { pearls } from "../pearls/pearls.js";
import { flight } from "../bird/bird.js";
import { isRebuilding } from "../rebuild/rebuild.js";
import { gust, isBlowing } from "../weather/gust.js";
import { GAME } from "../config/game.js";

const somethingToSteal = () => pearls.some((pearl) => pearl.state === "hung");
// pearls still to be saved beyond the star's need (the ones not stolen yet, minus GAME.starNeeds)
const pearlsToSpare = () => pearls.filter((pearl) => pearl.state !== "lost").length - GAME.starNeeds;

const state = { taughtNight: -1, calmUntil: 0, nextAt: {}, breathed: false };

// a value from its first (start of the night) to its last (midnight), in a straight line
const along = (values, pressure) => values[0] + (values.at(-1) - values[0]) * pressure;
// harder as midnight comes: the share of the night gone, 0 to 1
export const pressureNow = () => Math.min(1, game.nightHeld / nightLength());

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

// those not yet carrying a pearl give up and fly off
function sendEmptyHandedAway(seconds) {
  if (!magpies.some((magpie) => !magpie.carrying && magpie.stage !== "flee")) return;
  scatterMagpies(seconds, { emptyHandedOnly: true });
  if (import.meta.env.DEV) console.log("[magpie] mercy: no pearl to spare, the magpies about fly off");
}

// Teaches tonight's new threat alone, then sends every known threat as often as the pressure asks, never more at once than it allows; a breather when the tree is low.
export function stepDirector(seconds) {
  if (isRebuilding()) return;   // the tree is a cloud flying home: nobody steals
  if (state.taughtNight !== run.nightIndex) {
    if (game.nightHeld < DIRECTOR.teachAt || briefingOn(seconds)) return;   // the first magpie waits for the elves' briefing
    state.taughtNight = run.nightIndex;
    const night = currentNight();
    showTip(night.tip);
    const first = night.threats[0];
    if (THREATS[first]) { THREATS[first].start(seconds, true); state.calmUntil = seconds + DIRECTOR.teachCalm; }
    return;
  }
  if (DIRECTOR.mercy.leaveLast && pearlsToSpare() <= 0) { sendEmptyHandedAway(seconds); return; }   // mercy: no pearl to spare, the magpies leave them alone
  if (seconds < state.calmUntil || momentOn(seconds) || beatWaiting() || flight.flying || (gust.storm && isBlowing(seconds))) return;   // no magpie flies against a storm   // nor while the birds cross: all eyes on them   // nobody steals during time with the elves
  if (currentNight().bonding && !isQuiet(seconds)) return;   // a bonding night: one thing at a time
  // one breather each time the tree dips low (and again only once it has recovered)
  if (health.value < DIRECTOR.breatherBelow && !state.breathed) { state.breathed = true; state.calmUntil = seconds + DIRECTOR.breatherSeconds; return; }
  if (health.value > DIRECTOR.breatherBelow + 0.05) state.breathed = false;
  const pressure = pressureNow();
  const spare = pearlsToSpare();
  const mercy = spare <= DIRECTOR.mercy.closeTo;   // close to losing: single magpies, slower
  for (const kind of currentNight().threats) {   // only tonight's own tricks, never the whole past at once
    const threat = THREATS[kind], pace = DIRECTOR.kinds[kind];
    if (!threat || !pace || pressure < (pace.from ?? 0)) continue;
    if (mercy && kind !== "magpie") continue;
    const slower = (currentNight().bonding ? DIRECTOR.bondingSlowdown : 1) * (mercy ? DIRECTOR.mercy.slower : 1);
    state.nextAt[kind] ??= seconds + along(pace.every, pressure) * slower * Math.random();
    if (seconds < state.nextAt[kind] || threat.underWay(seconds) >= (mercy ? 1 : Math.round(along(pace.max, pressure)))) continue;
    if (kind.startsWith("magpie") && (!roomForMagpies(kind) || !somethingToSteal())) continue;   // never more magpies than tonight allows, never with no pearl up
    threat.start(seconds, false);
    state.nextAt[kind] = seconds + along(pace.every, pressure) * slower * (0.6 + Math.random() * 0.8);
  }
}

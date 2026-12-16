import { uniform } from "three/tsl";
import { HEARTBEAT, HEART_ALARM } from "../config/look.js";
import { lerp } from "../helpers/math.js";
import { magpies } from "../threats/magpie/magpies.js";

// where the tree's heartbeat is in its cycle (turns) and how strong it beats: read by every dot (scene/heartbeat.js)
export const heartPhase = uniform(0);
export const heartStrength = uniform(1);
const state = { tension: 0, period: HEARTBEAT.periodSeconds, lastTarget: 0 };
const beatListeners = [];
// called at the start of every beat with the tension (0–1): the suspense sound beats with the tree
export const onHeartBeat = (listener) => beatListeners.push(listener);
const edge = document.getElementById("dread");

// how close a magpie is to taking a pearl: 0 none, comingTension on its way, 1 eyeing or diving
function tensionNow() {
  const near = magpies.filter((magpie) => magpie.shooedAt === null && magpie.stage !== "flee");
  if (near.some((magpie) => magpie.stage === "eye" || magpie.stage === "dive")) return 1;
  return near.length ? HEART_ALARM.comingTension : 0;
}
const periodFor = (tension) => (tension === 1 ? HEART_ALARM.eyeSeconds : tension > 0 ? HEART_ALARM.comingSeconds : HEARTBEAT.periodSeconds);

// Each frame: the heartbeat quickens and strengthens while a magpie is near (like the suspense sound), and the night closes in round the edges on each beat.
export function stepHeartbeat(deltaSeconds) {
  const target = tensionNow();
  if (target > 0 && state.lastTarget === 0) heartPhase.value = 1;   // a magpie appears: the heart thumps at once
  state.lastTarget = target;
  const ease = Math.min(1, deltaSeconds / HEART_ALARM.easeSeconds);
  state.tension += (target - state.tension) * ease;
  state.period = lerp(state.period, periodFor(target), ease);
  const phase = heartPhase.value + deltaSeconds / state.period;
  if (phase >= 1) beatListeners.forEach((listener) => listener(target));
  heartPhase.value = phase % 1;
  heartStrength.value = 1 + state.tension * HEART_ALARM.boost;
  const beat = Math.exp(-heartPhase.value * HEART_ALARM.edgeFade);   // a thump at the start of each cycle, fading
  edge.style.opacity = edge.classList.contains("on") ? "" : (state.tension * HEART_ALARM.edge * beat).toFixed(3);   // the magpie king's own dread takes over when it comes
}

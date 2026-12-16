import { WONDERS } from "../config/wonders.js";
import { behold } from "./behold.js";
import { drawBird } from "../bird/drawBird.js";
import { brushTree } from "../bird/brushTree.js";
import { evening } from "../evening/eveningClock.js";
import { buildFlight } from "./geeseFlight.js";
import { blownOffset } from "../weather/blownAway.js";

const GEESE = WONDERS.geese;
const FLAP_RATE = 1.4;   // wingbeats a second, slow and wide
const state = { since: null, direction: 1, geese: [], flight: null, leftAt: null, blownAt: null, blownDirection: 1 };
const OFF_SCREEN = 120;   // px past an edge: gone

// The wild geese crossing high over the sky; the elves wave at them, and Bramble would go with them.
// quiet: just passing over, each time a different flight (the elves don't stop to look, but a goose that clips the tree still knocks grains loose)
export function startGeese(seconds, { quiet = false } = {}) {
  const flight = buildFlight(quiet);
  Object.assign(state, { since: seconds, leftAt: null, blownAt: null, direction: Math.random() < 0.5 ? 1 : -1, flight, geese: flight.geese });
  if (!quiet) behold(seconds, { lookX: state.direction > 0 ? innerWidth * 0.3 : innerWidth * 0.7, aweSeconds: 3, reactSeconds: GEESE.waveSeconds, react: "wave", reactions: { clumsy: "cry" }, words: "geese", answer: "geeseAnswer", firstSpeaker: "clumsy" });
}
export const geeseFlying = () => state.since !== null;
// midnight: a flight still crossing climbs away, so nothing flies over the end
export function sendGeeseAway(seconds) { if (state.since !== null && state.leftAt === null) state.leftAt = seconds; }
// a storm carries them off downwind
export function blowGeeseAway(seconds, direction) {
  if (state.since === null || state.blownAt !== null) return;
  Object.assign(state, { blownAt: seconds, blownDirection: direction, leftAt: state.leftAt ?? seconds });
}

// the flight moves on; each goose over the tree brushes it
export function stepGeese(seconds) {
  if (state.since === null) return;
  const { gap, height, crossSeconds } = state.flight;
  const share = (seconds - state.since) / crossSeconds;
  if (share > 1) { state.since = null; return; }
  const trail = state.geese.length * gap * 2;
  const leaderX = state.direction > 0 ? -trail / 2 + share * (innerWidth + trail) : innerWidth + trail / 2 - share * (innerWidth + trail);
  const climb = state.leftAt === null ? 0 : (seconds - state.leftAt) ** 2 * GEESE.leaveRise;
  const leaderY = innerHeight * height + Math.sin(share * Math.PI * 2) * 8 - climb;
  if (leaderY + state.geese.length * gap < 0) { state.since = null; return; }   // gone over the top
  for (const goose of state.geese) {
    const carried = state.blownAt === null ? { x: 0, y: 0 } : blownOffset(state.blownAt, state.blownDirection, seconds, goose.phase);
    goose.x = leaderX - state.direction * (goose.back * gap + Math.sin(seconds * 0.7 + goose.phase) * goose.wander) + carried.x;
    goose.y = leaderY + goose.down * gap + Math.sin(seconds * 1.1 + goose.phase * 3) * goose.wander * 0.5 + carried.y;
    if (state.leftAt === null) brushTree(goose, seconds);   // they mean no harm, but the ones that clip the tree knock grains loose
  }
  if (state.blownAt !== null && state.geese.every((goose) => goose.x < -OFF_SCREEN || goose.x > innerWidth + OFF_SCREEN)) state.since = null;   // blown off the screen
}

export function drawGeese(seconds) {
  if (state.since === null) return;
  const ink = evening.progress >= GEESE.nightFrom ? GEESE.nightInk : undefined;   // pale against the night sky
  for (const goose of state.geese) drawBird(goose, Math.sin((seconds + goose.phase) * FLAP_RATE * goose.flap * Math.PI * 2), state.flight.size * goose.size, state.direction, ink);
}

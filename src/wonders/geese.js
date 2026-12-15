import { WONDERS } from "../config/wonders.js";
import { behold } from "./behold.js";
import { drawBird } from "../bird/drawBird.js";
import { brushTree } from "../bird/brushTree.js";
import { evening } from "../evening/eveningClock.js";

const GEESE = WONDERS.geese;
const FLAP_RATE = 1.4;   // wingbeats a second, slow and wide
const state = { since: null, direction: 1, geese: [] };

// The wild geese: a long V crossing high over the sky; the elves wave at them, and Bramble would go with them.
// They mean no harm, but the ones that clip the tree's top knock grains loose, like any bird.
// quiet: just passing over (the elves don't stop to look, but a goose that clips the tree still knocks grains loose)
export function startGeese(seconds, { quiet = false } = {}) {
  Object.assign(state, { since: seconds, direction: Math.random() < 0.5 ? 1 : -1 });
  state.geese = Array.from({ length: GEESE.count }, (unused, goose) => ({ rank: Math.ceil(goose / 2), side: goose % 2 ? 1 : -1, x: 0, y: 0, touchedAt: null, phase: goose * 0.23 }));
  if (!quiet) behold(seconds, { lookX: state.direction > 0 ? innerWidth * 0.3 : innerWidth * 0.7, aweSeconds: 3, reactSeconds: GEESE.waveSeconds, react: "wave", reactions: { clumsy: "cry" }, words: "geese", answer: "geeseAnswer", firstSpeaker: "clumsy" });
}

// the V moves on; each goose over the tree brushes it
export function stepGeese(seconds) {
  if (state.since === null) return;
  const share = (seconds - state.since) / GEESE.crossSeconds;
  if (share > 1) { state.since = null; return; }
  const span = innerWidth + GEESE.count * GEESE.gapPixels * 2;
  const leaderX = state.direction > 0 ? -GEESE.count * GEESE.gapPixels + share * span : innerWidth + GEESE.count * GEESE.gapPixels - share * span;
  const leaderY = innerHeight * GEESE.y + Math.sin(share * Math.PI * 2) * 8;
  for (const goose of state.geese) {
    goose.x = leaderX - state.direction * goose.rank * GEESE.gapPixels;
    goose.y = leaderY + goose.side * goose.rank * GEESE.gapPixels * 0.55;
    brushTree(goose, seconds);   // they mean no harm, but the ones that clip the tree knock grains loose
  }
}

export function drawGeese(seconds) {
  if (state.since === null) return;
  const ink = evening.progress >= GEESE.nightFrom ? GEESE.nightInk : undefined;   // pale against the night sky
  for (const goose of state.geese) drawBird(goose, Math.sin((seconds + goose.phase) * FLAP_RATE * Math.PI * 2), GEESE.size * (1 - goose.rank * 0.03), state.direction, ink);
}

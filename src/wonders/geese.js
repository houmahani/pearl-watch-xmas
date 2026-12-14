import { WONDERS } from "../config/wonders.js";
import { behold } from "./behold.js";
import { drawBird } from "../bird/drawBird.js";
import { evening } from "../evening/eveningClock.js";

const GEESE = WONDERS.geese;
const FLAP_RATE = 1.4;   // wingbeats a second, slow and wide
const state = { since: null, direction: 1 };

// The wild geese: a long V crossing high over the sky, harmless; the elves wave at them, and Bramble would go with them.
export function startGeese(seconds) {
  Object.assign(state, { since: seconds, direction: Math.random() < 0.5 ? 1 : -1 });
  behold(seconds, { lookX: state.direction > 0 ? innerWidth * 0.3 : innerWidth * 0.7, aweSeconds: 3, reactSeconds: GEESE.waveSeconds, react: "wave", reactions: { clumsy: "cry" }, words: "geese", answer: "geeseAnswer", firstSpeaker: "clumsy" });
}

export function drawGeese(seconds) {
  if (state.since === null) return;
  const share = (seconds - state.since) / GEESE.crossSeconds;
  if (share > 1) { state.since = null; return; }
  const span = innerWidth + GEESE.count * GEESE.gapPixels * 2;
  const leaderX = state.direction > 0 ? -GEESE.count * GEESE.gapPixels + share * span : innerWidth + GEESE.count * GEESE.gapPixels - share * span;
  const leaderY = innerHeight * GEESE.y + Math.sin(share * Math.PI * 2) * 8;
  const ink = evening.progress >= GEESE.nightFrom ? GEESE.nightInk : undefined;   // pale against the night sky
  for (let goose = 0; goose < GEESE.count; goose++) {
    const rank = Math.ceil(goose / 2), side = goose % 2 ? 1 : -1;   // the leader, then one on each arm of the V
    const bird = { x: leaderX - state.direction * rank * GEESE.gapPixels, y: leaderY + side * rank * GEESE.gapPixels * 0.55 };
    drawBird(bird, Math.sin((seconds + goose * 0.23) * FLAP_RATE * Math.PI * 2), GEESE.size * (1 - rank * 0.03), state.direction, ink);
  }
}

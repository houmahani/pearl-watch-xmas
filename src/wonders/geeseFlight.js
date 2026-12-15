import { WONDERS } from "../config/wonders.js";

const GEESE = WONDERS.geese;
const PASSING = GEESE.passing;
const between = ([low, high]) => low + Math.random() * (high - low);
const FORMATIONS = ["vee", "skein", "loose"];

// where each goose flies in its formation, in gaps behind (back) and below (down) the leader
const PLACES = {
  vee: (index) => { const rank = Math.ceil(index / 2); return { back: rank, down: (index % 2 ? 1 : -1) * rank * 0.55 }; },
  skein: (index) => ({ back: index, down: index * 0.35 }),   // one long slanting line
  loose: (index) => ({ back: index * 0.8 + Math.random() * 0.8, down: (Math.random() - 0.5) * 2.4 }),
};

// One flight of geese: the wonder's own V, or a passing flight that is never quite the same (how many, how high, how fast, its shape).
export function buildFlight(quiet) {
  const formation = quiet ? FORMATIONS[Math.floor(Math.random() * FORMATIONS.length)] : "vee";
  const count = quiet ? Math.round(between(PASSING.count)) : GEESE.count;
  const geese = Array.from({ length: count }, (unused, index) => ({
    ...PLACES[formation](index), x: 0, y: 0, touchedAt: null, phase: Math.random() * 6,
    wander: quiet ? between(PASSING.wander) : 0, size: 1 - Math.ceil(index / 2) * 0.03 + (quiet ? (Math.random() - 0.5) * 0.15 : 0), flap: quiet ? between(PASSING.flap) : 1,
  }));
  return quiet
    ? { geese, gap: between(PASSING.gapPixels), height: between(PASSING.height), crossSeconds: between(PASSING.crossSeconds), size: between(PASSING.size) }
    : { geese, gap: GEESE.gapPixels, height: GEESE.y, crossSeconds: GEESE.crossSeconds, size: GEESE.size };
}

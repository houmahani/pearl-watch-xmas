import { BIRD } from "../config/bird.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { lerp } from "../helpers/math.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { brushTree } from "./brushTree.js";
import { blownOffset } from "../weather/blownAway.js";

const SCREEN_MARGIN = 80;   // px past the edges where birds appear and leave
const firstAfter = () => (ADDRESS_OPTIONS.bird ? 1 : BIRD.firstAfter);
const nextWait = () => (ADDRESS_OPTIONS.bird ? BIRD.testEvery : lerp(BIRD.everyMin, BIRD.everyMax, Math.random()));
const offScreen = (bird) => bird.x < -SCREEN_MARGIN || bird.x > innerWidth + SCREEN_MARGIN || bird.y < -SCREEN_MARGIN;

// A flight: one bird, or now and then a little flock in a V, crossing the screen; shooed (fledAt), it climbs away.
export const flight = { flying: false, direction: 1, startedAt: 0, crossY: 0, nextAt: null, fledAt: null, birds: [], blownAt: null, blownDirection: 1 };

// directed: the game's director launches the flights (launchFlight); otherwise they come by themselves now and then
export function stepBirds(seconds, directed = false) {
  flight.nextAt ??= seconds + firstAfter();
  if (!directed && !flight.flying && seconds >= flight.nextAt) launchFlight(seconds);
  if (!flight.flying) return;
  const flown = seconds - flight.startedAt;
  const progress = flown / BIRD.crossSeconds;
  const climb = flight.fledAt === null ? 0 : (seconds - flight.fledAt) ** 2 * BIRD.fleeRise;
  const leaderX = flight.direction > 0 ? lerp(-SCREEN_MARGIN, innerWidth + SCREEN_MARGIN, progress) : lerp(innerWidth + SCREEN_MARGIN, -SCREEN_MARGIN, progress);
  const leaderY = flight.crossY + Math.sin(flown * BIRD.bobRate * Math.PI * 2) * BIRD.bob - climb;
  for (const bird of flight.birds) {
    const carried = flight.blownAt === null ? { x: 0, y: 0 } : blownOffset(flight.blownAt, flight.blownDirection, seconds, bird.phase);
    bird.x = leaderX - flight.direction * bird.back + carried.x;
    bird.y = leaderY + bird.side + Math.sin(flown * 2 + bird.phase) * 3 + carried.y;
    if (flight.fledAt === null) brushTree(bird, seconds);
  }
  if ((progress > 0.5 || flight.blownAt !== null) && flight.birds.every(offScreen)) {
    flight.flying = false;
    flight.nextAt = seconds + nextWait();
  }
}

// midnight: a flight still crossing climbs away, as if shooed
export function sendBirdsAway(seconds) { if (flight.flying && flight.fledAt === null) flight.fledAt = seconds; }

// isFlock: a flock in a V for sure (the night's flocks), else now and then
export function launchFlight(seconds, isFlock = Math.random() < BIRD.flockChance) {
  const top = cellToScreen(treeGeometry().topTip.x, treeGeometry().topTip.y).y;
  const count = isFlock ? Math.round(lerp(BIRD.flockMin, BIRD.flockMax, Math.random())) : 1;
  Object.assign(flight, { flying: true, startedAt: seconds, fledAt: null, blownAt: null, direction: Math.random() < 0.5 ? 1 : -1 });
  flight.crossY = lerp(top, groundScreenY(), lerp(BIRD.heightBand[0], BIRD.heightBand[1], Math.random()));
  // the leader in front, the others behind it on either side, a V
  flight.birds = Array.from({ length: count }, (_, index) => {
    const rank = Math.ceil(index / 2);
    return { back: rank * BIRD.flockSpacing, side: (index % 2 ? -1 : 1) * rank * BIRD.flockSpacing * 0.45, phase: Math.random() * 6, x: 0, y: 0, touchedAt: null };
  });
}

// where the elves look while birds fly by: the first one on screen
export const birdOnScreen = () => (flight.flying ? flight.birds.find((bird) => bird.x > 0 && bird.x < innerWidth) ?? null : null);
// a click this close to a bird (not yet shooed) shoos them all
export const birdNear = (x, y) => flight.flying && flight.fledAt === null && flight.birds.some((bird) => Math.hypot(bird.x - x, bird.y - y) < BIRD.shooRadius);
export function shooBirds(seconds) { flight.fledAt = seconds; }
// a storm carries the flight off downwind
export function blowBirdsAway(seconds, direction) {
  if (!flight.flying || flight.blownAt !== null) return;
  Object.assign(flight, { blownAt: seconds, blownDirection: direction, fledAt: flight.fledAt ?? seconds });
}

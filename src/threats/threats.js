import { flight, launchFlight } from "../bird/bird.js";
import { isBlowing, startGust } from "../weather/gust.js";
import { evening } from "../evening/eveningClock.js";
import { STORM } from "../config/weather.js";
import { magpies, launchMagpie } from "./magpie/magpies.js";

// Every threat the director can send: how to start one (teach: the first time, slow and alone), and how many are under way.
export const THREATS = {
  magpie: { start: (seconds, teach) => launchMagpie(seconds, teach), underWay: () => magpies.length },
  flock: { start: (seconds) => launchFlight(seconds), underWay: () => (flight.flying ? 1 : 0) },
  gust: { start: (seconds) => startGust(seconds, evening.progress >= STORM.from && Math.random() < STORM.chance), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
};

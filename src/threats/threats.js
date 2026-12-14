import { flight, launchFlight } from "../bird/bird.js";
import { isBlowing, startGust } from "../weather/gust.js";
import { magpies, launchMagpie } from "./magpie/magpies.js";
import { launchSnowLoad, snowLoads } from "./snowLoad/snowLoads.js";

// Every threat the director can send: how to start one (teach: the first time, slow and alone), and how many are under way.
export const THREATS = {
  magpie: { start: (seconds, teach) => launchMagpie(seconds, teach), underWay: () => magpies.length },
  snowLoad: { start: (seconds, teach) => launchSnowLoad(seconds, teach), underWay: () => snowLoads.length },
  flock: { start: (seconds) => launchFlight(seconds), underWay: () => (flight.flying ? 1 : 0) },
  gust: { start: (seconds) => startGust(seconds, false), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
  storm: { start: (seconds) => startGust(seconds, true), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
};

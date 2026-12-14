import { flight, launchFlight } from "../bird/bird.js";
import { isBlowing, startGust } from "../weather/gust.js";
import { magpies, launchMagpie } from "./magpie/magpies.js";
import { launchProjectile, projectiles } from "./projectiles/projectiles.js";

const flyingOf = (kindName) => () => projectiles.filter((projectile) => projectile.kindName === kindName).length;
const projectileThreat = (kindName) => ({ start: (seconds, teach) => launchProjectile(kindName, seconds, teach), underWay: flyingOf(kindName) });

// Every threat the director can send: how to start one (teach: the first time, slow and alone), and how many are under way.
export const THREATS = {
  magpie: { start: (seconds, teach) => launchMagpie(seconds, teach), underWay: () => magpies.length },
  // two at once, from opposite sides: the visitor has to choose
  magpiePair: { start: (seconds, teach) => { launchMagpie(seconds, teach, false, -1); launchMagpie(seconds, teach, false, 1); }, underWay: () => Math.floor(magpies.length / 2) },
  magpieKing: { start: (seconds) => launchMagpie(seconds, false, true), underWay: () => magpies.filter((magpie) => magpie.king).length },
  villageSnowball: projectileThreat("villageSnowball"),
  shootingStar: projectileThreat("shootingStar"),
  wishStar: projectileThreat("wishStar"),
  firework: projectileThreat("firework"),
  icicle: projectileThreat("icicle"),
  flock: { start: (seconds) => launchFlight(seconds), underWay: () => (flight.flying ? 1 : 0) },
  gust: { start: (seconds) => startGust(seconds, false), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
  storm: { start: (seconds) => startGust(seconds, true), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
};

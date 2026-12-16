import { flight, launchFlight } from "../bird/bird.js";
import { isBlowing, startGust } from "../weather/gust.js";
import { magpies, launchMagpie } from "./magpie/magpies.js";
import { launchProjectile, projectiles } from "./projectiles/projectiles.js";

const SWARM_SIZE = 2, METEORS = 3, METEOR_GAP = 0.7;   // a swarm's magpies; a shower's stars and seconds between two
const flyingOf = (kindName) => () => projectiles.filter((projectile) => projectile.kindName === kindName).length;
const projectileThreat = (kindName) => ({ start: (seconds, teach) => launchProjectile(kindName, seconds, teach), underWay: flyingOf(kindName) });

// Every threat the director can send: how to start one (teach: the first time, slow and alone), and how many are under way.
export const THREATS = {
  magpie: { start: (seconds, teach) => launchMagpie(seconds, teach), underWay: () => magpies.length },
  // two at once, from opposite sides: the visitor has to choose
  magpiePair: { start: (seconds, teach) => { launchMagpie(seconds, teach, false, -1); launchMagpie(seconds, teach, false, 1); }, underWay: () => Math.floor(magpies.length / 2) },
  magpieFast: { start: (seconds, teach) => launchMagpie(seconds, teach, false, null, "fast"), underWay: () => magpies.filter((magpie) => magpie.variant.pace).length },
  magpieBig: { start: (seconds, teach) => launchMagpie(seconds, teach, false, null, "big"), underWay: () => magpies.filter((magpie) => magpie.variant.taps).length },
  magpieHidden: { start: (seconds, teach) => launchMagpie(seconds, teach, false, null, "hidden"), underWay: () => magpies.filter((magpie) => magpie.variant.faint).length },
  // a swarm: several at once, from everywhere
  magpieSwarm: { start: (seconds, teach) => { for (let count = 0; count < SWARM_SIZE; count++) launchMagpie(seconds, teach, false, null, count % 2 ? "fast" : null); }, underWay: () => Math.floor(magpies.length / SWARM_SIZE) },
  // a meteor shower: shooting stars one after another
  meteorShower: { start: (seconds, teach) => { for (let count = 0; count < METEORS; count++) launchProjectile("shootingStar", seconds + count * METEOR_GAP, teach); }, underWay: flyingOf("shootingStar") },
  // a feint: one chatters and hovers long on one side, while another slips in silently from the other
  magpieFeint: { start: (seconds, teach) => { const side = Math.random() < 0.5 ? -1 : 1; launchMagpie(seconds, teach, false, side, "decoy"); launchMagpie(seconds, teach, false, -side, "silent"); }, underWay: () => magpies.filter((magpie) => magpie.variant.decoy).length },
  magpieKing: { start: (seconds) => launchMagpie(seconds, false, true), underWay: () => magpies.filter((magpie) => magpie.king).length },
  villageSnowball: projectileThreat("villageSnowball"),
  shootingStar: projectileThreat("shootingStar"),
  wishStar: projectileThreat("wishStar"),
  firework: projectileThreat("firework"),
  icicle: projectileThreat("icicle"),
  flock: { start: (seconds) => launchFlight(seconds, true), underWay: () => (flight.flying ? 1 : 0) },
  gust: { start: (seconds) => startGust(seconds, false), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
  storm: { start: (seconds) => startGust(seconds, true), underWay: (seconds) => (isBlowing(seconds) ? 1 : 0) },
};

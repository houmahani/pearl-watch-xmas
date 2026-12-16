import { CATCH, SHATTER } from "../config/pearlCatch.js";
import { CATCH_LINES } from "../data/pearlCatchLines.js";
import { crew } from "../crew/crew.js";
import { walkTowards } from "../crew/updateElf.js";
import { pearls } from "../pearls/pearls.js";
import { groundScreenY } from "../world/screenMapping.js";
import { inPixels } from "../world/view.js";
import { marvel } from "../wonder/marvel.js";
import { nameOf } from "../warmth/warmth.js";
import { say } from "../speech/speech.js";
import { playSound } from "../sound/sounds.js";
import { catcherTraitsOf, handsY, isFreeToCatch } from "./catcherTraits.js";
import { decideWhoChases } from "./decideToChase.js";
import { landingX } from "./fallTime.js";

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
// the shards of shattered pearls, lying on the snow a moment: screen px, px/s, colour, when it broke
export const shards = [];

// A shooed magpie lets go of its pearl: it falls gently, and the elves decide who races for it.
export function dropPearl(pearl, seconds) {
  Object.assign(pearl, { state: "falling", carrier: null, speedX: 0, speedY: 0, gravity: CATCH.fallGravity, dropped: true, dropHeight: groundScreenY() - pearl.y });
  if (import.meta.env.DEV) console.log(`[pearl] dropped from ${Math.round(pearl.dropHeight)} px up`);
  decideWhoChases(pearl, seconds);
}

// Each frame: a chaser under the pearl catches it; a dropped pearl reaching the snow shatters if it fell from high, else it lies there to be fetched.
export function stepPearlCatch(seconds) {
  for (const pearl of pearls) {
    if (!pearl.dropped || pearl.state !== "falling") continue;
    const catcher = crew.find((elf) => elf.task === "chasePearl" && elf.chasing === pearl && seconds >= elf.chaseFrom
      && Math.abs(elf.x - pearl.x) < inPixels(CATCH.catchReach) && pearl.y >= handsY(elf) - inPixels(CATCH.catchReach));
    if (catcher) { catchPearl(catcher, pearl, seconds); continue; }
    if (pearl.y < groundScreenY()) continue;
    pearl.dropped = false;
    callOffChasers(pearl);
    if (pearl.dropHeight > inPixels(CATCH.shatterAbove)) shatter(pearl, seconds);
    else if (import.meta.env.DEV) console.log("[pearl] missed, landed softly in the snow: an elf will fetch it");
  }
  stepShards(seconds);
}

// A chaser waits its reaction, then runs to where the pearl will come down.
export function updateChaser(elf, deltaSeconds, seconds) {
  const pearl = elf.chasing;
  if (!pearl || !pearl.dropped || pearl.state !== "falling") { Object.assign(elf, { task: "rest", chasing: null }); return; }
  elf.facing = Math.sign(pearl.x - elf.x) || elf.facing;
  if (seconds < elf.chaseFrom) return;
  const target = landingX(pearl, handsY(elf));
  if (Math.abs(target - elf.x) > inPixels(CATCH.catchReach) * 0.3) walkTowards(elf, target, deltaSeconds * CATCH.runFactor * catcherTraitsOf(elf).runBoost);
}
// its pose while chasing: taking it in, running, arms up as it comes
export function chasePoseOf(elf, seconds) {
  if (seconds < elf.chaseFrom || !elf.chasing) return { pose: "catch", reach: 0.3 };
  const close = Math.abs(landingX(elf.chasing, handsY(elf)) - elf.x) < inPixels(CATCH.catchReach) * 2;
  return close ? { pose: "catch", reach: 1 } : { pose: "run", reach: null };
}

function callOffChasers(pearl) {
  for (const elf of crew) if (elf.task === "chasePearl" && elf.chasing === pearl) Object.assign(elf, { task: "rest", chasing: null });
}

// In its hands: it takes the pearl straight back up to its spot (pearls/pearlJob.js: walk, ladder or toss, hang); a friend cheers.
function catchPearl(elf, pearl, seconds) {
  callOffChasers(pearl);
  Object.assign(pearl, { state: "carried", carrier: elf, dropped: false, gravity: null });
  Object.assign(elf, { task: "pearlWalk", pearl, hole: { x: pearl.spot.x, y: pearl.spot.y }, pearlHigh: false, awaitingPearl: false, carrying: 1, chasing: null });
  playSound("chime");
  say(elf, pick(CATCH_LINES.caught), CATCH.bubbleSeconds, { urgent: true });
  if (import.meta.env.DEV) console.log(`[elf] ${nameOf(elf)} caught the pearl and takes it back up`);
  const cheerer = crew.filter((other) => other !== elf && isFreeToCatch(other, seconds)).sort((one, other) => Math.abs(one.x - elf.x) - Math.abs(other.x - elf.x))[0];
  if (cheerer) marvel(cheerer, seconds, { pose: "cheer", duration: CATCH.cheerSeconds, lookX: elf.x });
}

// Nobody caught it and it fell from high: it shatters on the snow, lost for good; the nearest elf facepalms.
function shatter(pearl, seconds) {
  Object.assign(pearl, { state: "lost", lostAt: seconds, gravity: null });
  const groundY = groundScreenY();
  for (let shardIndex = 0; shardIndex < SHATTER.shards; shardIndex++) {
    const angle = Math.PI + Math.random() * Math.PI;   // up and out, never into the snow
    const speed = inPixels(SHATTER.speed[0] + Math.random() * (SHATTER.speed[1] - SHATTER.speed[0]));
    shards.push({ x: pearl.x, y: groundY, speedX: Math.cos(angle) * speed, speedY: Math.sin(angle) * speed - inPixels(SHATTER.lift) * Math.random(), colour: pearl.colour, brokeAt: seconds, groundY });
  }
  playSound("ice");
  if (import.meta.env.DEV) console.log("[pearl] missed from high: it shattered, lost");
  const witness = crew.filter((elf) => elf.climb <= 0 && !elf.ill).sort((one, other) => Math.abs(one.x - pearl.x) - Math.abs(other.x - pearl.x))[0];
  if (!witness) return;
  marvel(witness, seconds, { pose: "facepalm", duration: SHATTER.reactSeconds, lookX: pearl.x });
  say(witness, pick(CATCH_LINES.shattered), CATCH.bubbleSeconds, { urgent: true });
}

let lastStepAt = null;
function stepShards(seconds) {
  const deltaSeconds = lastStepAt === null ? 0 : Math.min(0.1, seconds - lastStepAt);
  lastStepAt = seconds;
  for (const shard of [...shards]) {
    if (seconds - shard.brokeAt > SHATTER.lifetime) { shards.splice(shards.indexOf(shard), 1); continue; }
    shard.speedY += inPixels(SHATTER.gravity) * deltaSeconds;
    shard.x += shard.speedX * deltaSeconds;
    shard.y = Math.min(shard.groundY, shard.y + shard.speedY * deltaSeconds);
    if (shard.y >= shard.groundY) { shard.speedY = 0; shard.speedX *= Math.max(0, 1 - SHATTER.roll * deltaSeconds); }
  }
}

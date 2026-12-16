import { LADDER_FALL } from "../config/ladderFall.js";
import { crew } from "../crew/crew.js";
import { ladders, leaveLadder } from "../crew/ladders.js";
import { postRequest, requests } from "../crew/board.js";
import { holderOf } from "../crew/holdLadder.js";
import { dropLadder, isUpALadder, toppleLadder } from "../crew/toppleLadder.js";
import { groundScreenY } from "../world/screenMapping.js";
import { nameOf } from "../warmth/warmth.js";
import { say } from "../speech/speech.js";
import { gust, gustStrength, isBlowing } from "./gust.js";

const STORM_LADDERS = LADDER_FALL.storm;
const BUSY_FOR_GOOD = new Set(["toHold", "holding", "chasePearl"]);
// any teammate on the ground drops what it is doing to hold the ladder (not one already holding, racing for a pearl or carrying one)
const isFree = (elf) => elf.climb <= 0 && !elf.onLadder && !elf.pearl && !BUSY_FOR_GOOD.has(elf.task) && !elf.ill && !elf.leaving && !elf.helper;
// one waiting on its own low rungs for a holder can step off and hold a teammate's instead (so they never all wait at once)
const waitingLow = (elf) => !elf.pearl && (elf.task === "waitLadder" || (elf.task === "climbUp" && elf.climb <= STORM_LADDERS.lowRung + 0.5 && !holderOf(elf)));   // or waiting its turn beside a ladder
const onALadder = (elf) => elf.ladder && (elf.climb > 0 || elf.task === "climbUp");
const holderComing = (elf) => crew.some((other) => other.task === "toHold" && other.request?.from === elf);
export const stormBlows = (seconds) => gust.storm && isBlowing(seconds);

// In a storm: an empty ladder blows over; an elf on a ladder clings on as it sways and shouts to a teammate to hold it steady.
// It only goes over if nobody is coming to hold it within holdWithin; a climber just starting waits on the low rungs until it is held.
export function stepStormLadders(seconds) {
  if (!stormBlows(seconds)) return;
  for (let index = ladders.length - 1; index >= 0; index--) {
    const ladder = ladders[index];
    if (ladder.user) continue;
    dropLadder(ladder.x, (groundScreenY() - ladder.topY) / ladder.scale, ladder.scale, gust.direction, seconds);
    ladders.splice(index, 1);
  }
  for (const elf of crew) {
    if (!onALadder(elf) || holderOf(elf) || holderComing(elf)) continue;
    if (elf.stormAskedAt === undefined || elf.stormAskedAt < gust.startedAt) { elf.stormAskedAt = seconds; elf.stormCallFrom = seconds; callForHolder(elf, seconds); }
    else if (seconds - elf.stormAskedAt > STORM_LADDERS.askAgain) { elf.stormAskedAt = seconds; callForHolder(elf, seconds); }   // nobody yet: it calls again
    if (isUpALadder(elf) && seconds - elf.stormCallFrom > STORM_LADDERS.holdWithin && toppleLadder(elf, seconds, gust.direction)) elf.stormAskedAt = undefined;
  }
}

function callForHolder(elf, seconds) {
  const friend = crew.filter((other) => other !== elf && (isFree(other) || waitingLow(other))).sort((one, other) => Math.abs(one.x - elf.x) - Math.abs(other.x - elf.x))[0];
  say(elf, friend ? `Hold it steady, ${nameOf(friend)}!` : "Whoa! Hold on…", STORM_LADDERS.sayingSeconds, { urgent: true });
  if (!friend) return;
  postRequest("holdLadder", elf);
  const request = requests.find((one) => one.kind === "holdLadder" && one.from === elf);
  request.takenBy = friend;
  if (friend.ladder) leaveLadder(friend, seconds);   // it steps off its own: left empty, that one blows over
  Object.assign(friend, { request, task: "toHold", hole: null, waitingFor: null, climb: 0, onLadder: false, marvel: null, frozenUntil: seconds });
  say(friend, "Got it!", STORM_LADDERS.sayingSeconds, { together: true });
}

// a climber in the storm, not held yet: it waits on the low rungs (elf units up)
export const stormKeepsLow = (elf, seconds) => stormBlows(seconds) && !holderOf(elf);
// a holder runs to the ladder in a storm
export const stormRush = (seconds) => (stormBlows(seconds) ? STORM_LADDERS.holderRun : 1);

// how far the ladder leans over in the wind right now (radians, round its foot): wide while nobody holds it, a tremble once held
export function ladderSway(elf, seconds) {
  if (!gust.storm || !elf.ladder || elf.climb <= 0) return 0;
  const amplitude = holderOf(elf) ? STORM_LADDERS.heldSway : STORM_LADDERS.sway;
  return (Math.sin(seconds * STORM_LADDERS.swayRate + elf.x) * 0.7 + gust.direction * 0.5) * amplitude * gustStrength(seconds);
}

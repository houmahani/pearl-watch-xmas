import { game } from "../game/gameState.js";
import { TOWER_TASKS, shoulderLift } from "./shoulderTower.js";
import { partOf, zoneScreen } from "../rebuild/conductors.js";
import { rebuild } from "../rebuild/rebuild.js";
import { DEFENCE } from "../config/defence.js";
import { ELF } from "../config/elf.js";
import { drawElf } from "../elf/drawElf.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { surfaceScreenY } from "./senseSand.js";
import { REST_DELAY, calmTime } from "./crew.js";
import { restPose } from "./idles.js";
import { traitsOf } from "./personalities.js";
import { BRAVO_POSES, finale, topTipCell } from "./finale.js";
import { drawLeaningLadder, perchCell } from "./perch.js";
import { PEARLS } from "../config/pearls.js";
import { elfScale } from "./updateElf.js";
import { drawPlayingElf, drawSleepBubbles } from "./play.js";
import { drawLappingElf } from "./treeLap.js";
import { TEAMWORK } from "../config/teamwork.js";
import { GATHER_TASKS, gatherLadderHeight } from "./gatherFromBranches.js";
import { faceTheHand, gazeAt } from "./watchHand.js";
import { isShooing } from "./standGuard.js";
import { pointer } from "../input/drag.js";
import { reactToHand } from "../visitor/handOnElf.js";
import { emotionOfHandPose } from "../config/elfEmotions.js";
import { isShivering } from "../weather/gust.js";
import { isMarvelling } from "../wonder/marvel.js";
import { star } from "../star/star.js";
import { griefPose } from "./grieve.js";
import { drawVisitorMood } from "./drawVisitorMood.js";
import { coldPose } from "../warmth/coldElf.js";
import { dozerMood } from "../bonding/dozing.js";
import { say } from "../speech/speech.js";
import { nameOf } from "../warmth/warmth.js";
import { catchBowlOf } from "./catchFalling.js";

const HAND_FEELINGS = new Set(["laugh", "shoo"]);   // tickled or cross: not a hello

const CONDUCT_ARMS_UP = 1;   // seconds into the toss pose: both arms up
export function drawOneElf(elf, seconds) {
  // ease the feet onto the sand surface, so it walks up and down the piles
  const surface = surfaceScreenY(elf.x);
  elf.y = elf.y ? elf.y + (surface - elf.y) * 0.2 : surface;
  const baseScale = ELF.scale;
  ELF.scale = elfScale(elf);
  ELF.facing = elf.facing;
  const elfSeconds = seconds + elf.phase;
  const ground = groundScreenY();
  faceTheHand(elf);
  const footY = elf.climb > 0 ? ground - elf.climb * ELF.scale : elf.y;
  // what it feels shows even when its hands are busy: grief, or the hand over it (a full pose at rest, a turn of the head when busy)
  const grieving = griefPose(elf, seconds);
  const handPose = reactToHand(elf.tickle, elf.personality, { x: elf.x, y: footY }, ELF.scale, pointer.down ? null : pointer.screen, seconds);
  if (handPose && game.phase === "playing" && !elf.introduced && !elf.helper && !HAND_FEELINGS.has(handPose.name)) elf.introduced = say(elf, `Hi, I'm ${nameOf(elf)}!`, undefined, { urgent: true });   // the first hello says its name (tried again if the bubble could not show)
  const shivering = elf.task !== "rest" && isShivering(seconds) ? "cold" : null;   // at rest it hugs itself (below); busy, it shivers as it works
  const emotion = grieving ?? (handPose && elf.task !== "rest" ? emotionOfHandPose(handPose.name) : null) ?? shivering;
  const react = { surprise: elf.surprise, reaction: elf.personality, gaze: gazeAt(elf, footY, ELF.scale), emotion };
  if (elf.task === "catchFalling") {   // running under the falling grains, then the bowl held up: nothing else shows meanwhile
    drawElf(elf.x, elf.y, elf.catchUntil === null ? "run" : "catchSand", elfSeconds, { ...react, surprise: 0, emotion: null, bowl: catchBowlOf(elf, seconds) });
    ELF.scale = baseScale;
    return;
  }
  if (TOWER_TASKS.has(elf.task)) {   // waiting for its friend, stepping up onto its shoulders, stepping down
    drawElf(elf.x, elf.y - shoulderLift(elf, elfScale(elf)), "idle", elfSeconds, react);
    ELF.scale = baseScale;
    return;
  }
  if (elf.task === "boost" && elf.braced) {   // bracing, hands up holding the climber's feet
    drawElf(elf.x, elf.y, "tossUp", CONDUCT_ARMS_UP, { ...react, release: 0, prop: null });
    ELF.scale = baseScale;
    return;
  }
  if (elf.task === "conduct") {   // the rebuild: pointing at its part, then hands up pulling it home, or turned to us asking
    const part = partOf(elf), lookingUp = rebuild.phase === "return" || rebuild.phase === "landed";
    if (part && !elf.rebuildAsking) ELF.facing = Math.sign(zoneScreen(part.zone).x - elf.x) || ELF.facing;
    const pose = elf.rebuildAsking ? "wave" : part?.done ? "cheer" : lookingUp ? "tossUp" : "point";
    drawElf(elf.x, elf.y, pose, pose === "tossUp" ? CONDUCT_ARMS_UP : elfSeconds, { ...react, facingUs: elf.rebuildAsking, release: 0, prop: null });
    ELF.scale = baseScale;
    return;
  }
  if (elf.task === "defend") {   // running under the magpie, then the throw
    const throwing = elf.defence.throwAt !== null, since = seconds - (elf.defence.throwAt ?? seconds);
    const heldStill = !throwing && seconds < elf.frozenUntil;   // a gasp or a trip holds it a moment: it looks up instead of running on the spot
    drawElf(elf.x, elf.y, throwing ? "tossUp" : heldStill ? "stare" : "run", throwing ? since : elfSeconds, { ...react, surprise: 0, emotion: null, release: DEFENCE.releaseSeconds, prop: throwing && since < DEFENCE.releaseSeconds ? "grain" : null });
    ELF.scale = baseScale;
    return;
  }
  if (elf.idle?.name === "lap") {
    drawLappingElf(elf, seconds, elfSeconds, ELF.scale, react);
    ELF.scale = baseScale;
    return;
  }
  if (grieving && elf.griefStops) {
    drawElf(elf.x, elf.y, grieving, elfSeconds, { ...react, emotion: null, facingUs: true });
    ELF.scale = baseScale;
    return;
  }
  const cold = coldPose(elf, seconds);
  if (cold) {
    drawElf(elf.x, elf.y, cold, elfSeconds, { ...react, mood: elf.ill ? "sad" : "cold" });
    ELF.scale = baseScale;
    return;
  }
  if (drawVisitorMood(elf, seconds, elfSeconds, react)) {
    ELF.scale = baseScale;
    return;
  }
  if (seconds < elf.callingUntil) {
    drawElf(elf.x, elf.y, "call", elfSeconds, react);
    ELF.scale = baseScale;
    return;
  }
  if (handPose && elf.task === "rest") {
    drawElf(elf.x, elf.y, handPose.name, handPose.seconds, { ...react, emotion: null, facingUs: true });
    ELF.scale = baseScale;
    return;
  }
  if (elf.task === "rest" && isShivering(seconds)) {
    drawElf(elf.x, elf.y, "shiver", elfSeconds, react);
    ELF.scale = baseScale;
    return;
  }
  if (seconds < elf.tripUntil) {
    drawElf(elf.x, elf.y, "trip", seconds - elf.tripStart, { ...react, noPebble: elf.blownDownAt === elf.tripStart });   // blown down by the king: no pebble to trip on
    ELF.scale = baseScale;
    return;
  }
  if (isMarvelling(elf, seconds)) {
    const { pose, start, lookX, facingUs, scene } = elf.marvel;
    if (lookX !== null) ELF.facing = Math.sign(lookX - elf.x) || 1;
    drawElf(elf.x, elf.y, pose, seconds - start, { ...react, emotion: null, facingUs, ...scene });
    ELF.scale = baseScale;
    return;
  }
  if (seconds < elf.admireUntil) {
    ELF.facing = Math.sign(innerWidth / 2 - elf.x) || 1;
    drawElf(elf.x, elf.y, "admire", elfSeconds, react);
    ELF.scale = baseScale;
    return;
  }
  if (seconds < elf.wavingUntil) {
    ELF.facing = Math.sign(innerWidth / 2 - elf.x) || 1;
    drawElf(elf.x, elf.y, "wave", elfSeconds, react);
    ELF.scale = baseScale;
    return;
  }
  const ladderHeight = elf.hole ? Math.max(30, (ground - cellToScreen(elf.hole.x, elf.hole.y).y) / ELF.scale) : 0;
  const perchScreen = cellToScreen(perchCell.x, perchCell.y);
  const perchLadderHeight = (ground - perchScreen.y) / ELF.scale;
  if (elf.task === "finaleWalk") {
    drawElf(elf.x, elf.y, "carry", elfSeconds, react);
  } else if (elf.task === "finaleClimb" || elf.task === "finalePlace") {
    drawElf(elf.x, ground, elf.task === "finalePlace" ? "paint" : "climb", elfSeconds,
      { climbHeight: elf.climb, ladderHeight, prop: elf.task === "finalePlace" ? "brush" : "ladder", ...react });
  } else if (seconds < finale.cheerUntil && elf.task === "rest") {
    ELF.facing = Math.sign(cellToScreen(topTipCell.x, 0).x - elf.x) || 1;
    drawElf(elf.x, elf.y, BRAVO_POSES[elf.personality] ?? "cheer", elfSeconds, react);
  } else if (elf.task === "perched") {
    drawLeaningLadder(perchScreen.x, ground, ELF.scale, 1, perchLadderHeight);
    ELF.facing = 1;
    const handNear = pointer.screen && Math.hypot(pointer.screen.x - perchScreen.x, pointer.screen.y - perchScreen.y) < 120;
    const mood = dozerMood(elf, seconds, handNear);   // grumbling just woken, or pretending to be awake
    const startle = Math.max(0, 1 - (seconds - (elf.wokenAt ?? -Infinity)) * 2);
    drawElf(perchScreen.x + 6, perchScreen.y, "dangle", elfSeconds, { ...react, mood: mood ?? react.mood, surprise: Math.max(react.surprise ?? 0, startle) });
    const scale = ELF.scale;
    if (!mood) drawSleepBubbles(elf, seconds, perchScreen.x + 6 + ELF.facing * 6 * scale, perchScreen.y - (ELF.bodyHeight + ELF.headRadius * 2 - ELF.legLength) * scale);
  } else if (elf.task === "climbPerch") {
    drawElf(elf.x, ground, "climb", elfSeconds, { climbHeight: elf.climb, ladderHeight: perchLadderHeight, prop: "ladder", ...react });
  } else if (elf.task === "toPerch") {
    drawElf(elf.x, elf.y, "walk", elfSeconds, react);
  } else if (elf.task === "holding") drawElf(elf.x, elf.y, "hold", elfSeconds, react);
  else if (elf.task === "tossUp") drawElf(elf.x, elf.y, "tossUp", seconds - elf.tossStart, { release: TEAMWORK.tossRelease, ...react });
  else if (elf.task === "waitSand" && !elf.onLadder) drawElf(elf.x, elf.y, "idle", elfSeconds, react);
  else if (elf.task === "paint" && !elf.onLadder) drawElf(elf.x, elf.y - shoulderLift(elf, elfScale(elf)), "paint", elfSeconds, react);   // from the ground, or a friend's shoulders
  else if (GATHER_TASKS.has(elf.task)) {
    drawElf(elf.x, ground, "climb", elfSeconds, { climbHeight: elf.climb, ladderHeight: gatherLadderHeight(elf, ELF.scale), prop: "ladder", ...react });
  } else if (elf.task === "sentry" && elf.sentryStill) {
    drawElf(elf.x, elf.y, "stare", elfSeconds, react);   // keeping watch, facing out
  } else if (elf.task === "guard" && elf.guardStill) {
    if (pointer.screen) ELF.facing = Math.sign(pointer.screen.x - elf.x) || ELF.facing;
    drawElf(elf.x, elf.y, isShooing(elf) ? "shoo" : "stare", elfSeconds, react);   // on guard: hands on hips, or shooing the hand away
  } else if (elf.task === "waitLadder") {
    ELF.facing = Math.sign(elf.waitingFor.x - elf.x) || 1;
    drawElf(elf.x, elf.y, "idle", elfSeconds, react);   // waiting its turn, looking at the ladder
  } else if (elf.task === "waitSand") {
    drawElf(elf.x, ground, "climb", elf.phase, { climbHeight: elf.climb, ladderHeight, ladderStandsAlone: Boolean(elf.ladder), prop: "ladder", ...react });   // still, on its rung
  } else if (elf.task === "pearlClimb" || (elf.task === "pearlHang" && elf.onLadder)) {
    drawElf(elf.x, ground, elf.task === "pearlHang" ? "paint" : "climb", elfSeconds, { climbHeight: elf.climb, ladderHeight, prop: elf.task === "pearlHang" ? null : "ladder", ...react });
  } else if (elf.task === "pearlWait") {
    drawElf(elf.x, ground, "climb", elf.phase, { climbHeight: elf.climb, ladderHeight, prop: "ladder", ...react });   // still at the top, waiting for the pearl
  } else if (elf.task === "pearlHang") drawElf(elf.x, elf.y, "paint", elfSeconds, { prop: null, ...react });
  else if (elf.task === "pearlPassToss") drawElf(elf.x, elf.y, "tossUp", seconds - elf.tossStart, { release: PEARLS.toss.release, prop: null, ...react });
  else if (elf.task === "rest" && elf.lookout && elf.lookoutStill) drawElf(elf.x, elf.y, "lookout", elfSeconds, react);   // keeping watch on its side
  else if (elf.task === "pearlToss") drawElf(elf.x, elf.y, "tossUp", seconds - elf.tossStart, { release: PEARLS.toss.release, prop: null, ...react });
  else if (elf.task === "starOffer") drawElf(elf.x, elf.y, star.offeredAt === null ? "walk" : "catch", elfSeconds, { reach: 1, ...react, emotion: null, facingUs: star.offeredAt !== null });   // holds the star up to the visitor
  else if (elf.task === "climbUp" || elf.task === "climbDown" || elf.task === "paint") {
    const sliding = elf.task === "climbDown" && traitsOf(elf).slides;
    drawElf(elf.x, ground, elf.task === "paint" ? "paint" : sliding ? "slide" : "climb", elfSeconds,
      { climbHeight: elf.climb, ladderHeight, ladderStandsAlone: Boolean(elf.ladder), prop: elf.task === "paint" ? "brush" : "ladder", ...react });
  } else {
    const atHome = Math.abs(elf.x - elf.home) < 2;
    if (elf.task === "rest" && atHome && (elf.idle || calmTime > REST_DELAY)) drawPlayingElf(elf, elfSeconds, seconds, react.gaze);
    else {
      const poseName = elf.task === "rest" ? (atHome ? restPose(elf) : "walk") : elf.carrying > 0 ? "carry" : "walk";
      drawElf(elf.x, elf.y, poseName, elfSeconds, react);
    }
  }
  ELF.scale = baseScale;
}

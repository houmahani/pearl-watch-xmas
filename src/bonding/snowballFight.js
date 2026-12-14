import { BONDING } from "../config/bonding.js";
import { ELF } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { crew } from "../crew/crew.js";
import { snowball, throwAtTheGlass } from "../play/snowball.js";
import { marvel } from "../wonder/marvel.js";
import { elfScale } from "../crew/updateElf.js";
import { say } from "../speech/speech.js";
import { playSound } from "../sound/sounds.js";
import { nearestElf } from "./nearestElf.js";
import { pointer } from "../input/drag.js";

const FIGHT = BONDING.fight;
// the fight: whose turn, the score, our ball in the air
export const fight = { on: false, round: 0, theirs: 0, ours: 0, nextThrowAt: 0, waitingSince: null, ball: null };
// any of the four with its feet on the snow can stop for a snowball fight (it picks up its job after)
const onTheGround = (elf) => !elf.helper && !elf.ill && !elf.leaving && elf.climb <= 0;
const players = () => crew.filter(onTheGround);

export function startSnowballFight(seconds) {
  const thrower = players().find((elf) => elf.personality === "eager") ?? players()[0];
  if (!thrower) return false;   // nobody down: it waits
  Object.assign(fight, { on: true, round: 0, theirs: 0, ours: 0, nextThrowAt: seconds, waitingSince: null, theirsFlying: false, ball: null, starter: thrower });
  say(thrower, "Snowball fight!");
}

// Their throw, then the visitor's turn; after the last round, or if the visitor doesn't play, it's over.
export function stepSnowballFight(seconds) {
  if (!fight.on) return;
  if (fight.ball && seconds - fight.ball.start >= FIGHT.flySeconds) landOurBall(seconds);
  if (fight.theirsFlying && !snowball.flying) yourTurn(seconds);   // their ball has hit the glass: now us
  if (fight.waitingSince !== null && seconds - fight.waitingSince > FIGHT.giveUpSeconds) { say(fight.thrower, "Too slow!"); endFight(); return; }
  if (fight.theirsFlying || fight.waitingSince !== null || fight.ball || snowball.flying || seconds < fight.nextThrowAt) return;
  if (fight.round >= FIGHT.rounds) { endFight(); return; }
  const thrower = fight.round === 0 ? fight.starter : players()[Math.floor(Math.random() * players().length)];
  if (!thrower) { endFight(); return; }
  throwAtTheGlass(thrower, seconds);
  Object.assign(fight, { theirs: fight.theirs + 1, round: fight.round + 1, theirsFlying: true, thrower });
}

// our turn, clearly: the thrower says so, they all turn to us and wave, a snowball sits in our hand
function yourTurn(seconds) {
  fight.theirsFlying = false;
  fight.waitingSince = seconds;
  say(fight.thrower, "Your turn! Tap one of us!", FIGHT.giveUpSeconds, { urgent: true });
  for (const elf of players()) if (elf !== fight.thrower) marvel(elf, seconds, { pose: "wave", duration: 1.8, delay: 0.3, facingUs: true });
}
export const isOurTurn = () => fight.on && fight.waitingSince !== null && !fight.ball;

// a tap near an elf in the fight throws our ball at it
export const fightTargetAt = (x, y) => (isOurTurn() ? nearestElf(players(), x, y, FIGHT.tapRadius) : null);
export function throwBack(elf, seconds) {
  fight.ball = { target: elf, start: seconds, fromX: pointer.screen?.x ?? innerWidth / 2, fromY: pointer.screen?.y ?? innerHeight };
  if (fight.thrower) fight.thrower.speech = null;
  fight.waitingSince = null;
  playSound("whoosh");
}

// hit: it falls on its bottom, and everyone laughs, the one hit too
function landOurBall(seconds) {
  const hit = fight.ball.target;
  fight.ball = null;
  fight.ours += 1;
  playSound("pop");
  marvel(hit, seconds, { pose: "trip", duration: 1.6 });
  for (const elf of players()) if (elf !== hit) marvel(elf, seconds, { pose: "laugh", duration: 2, delay: 0.3, facingUs: true });
  fight.nextThrowAt = seconds + FIGHT.nextThrowSeconds;
}

function endFight() {
  fight.on = false;
  say(fight.starter, fight.ours >= fight.theirs ? "Rematch tomorrow!" : "We win!");
}

// our ball: in our hand while it's our turn (it follows the cursor, bobbing a little), then from the hand into the scene, smaller as it goes
export function drawOurSnowball(seconds) {
  if (isOurTurn() && pointer.screen) { drawBall(pointer.screen.x + 16, pointer.screen.y + 14 + Math.sin(seconds * 5) * 2, FIGHT.ballPixels * 0.7); return; }
  if (!fight.ball) return;
  const share = Math.min(1, (seconds - fight.ball.start) / FIGHT.flySeconds);
  const elf = fight.ball.target, scale = elfScale(elf);
  const toY = elf.y - (ELF.legLength + ELF.bodyHeight) * scale;
  const x = fight.ball.fromX + (elf.x - fight.ball.fromX) * share, y = fight.ball.fromY + (toY - fight.ball.fromY) * share - Math.sin(share * Math.PI) * 120;
  drawBall(x, y, FIGHT.ballPixels * (1 - share * 0.8));
}

function drawBall(x, y, radius) {
  context.save();
  context.fillStyle = "#FBFAFF";
  context.strokeStyle = "rgba(60, 60, 110, 0.5)";
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}
export const isFighting = () => fight.on;
if (import.meta.env.DEV) window.fight = { fight, startSnowballFight, isOurTurn };   // debug: the snowball fight

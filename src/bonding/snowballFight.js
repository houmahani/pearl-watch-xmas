import { BONDING } from "../config/bonding.js";
import { ELF } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { crew } from "../crew/crew.js";
import { snowball, throwAtTheGlass } from "../play/snowball.js";
import { marvel } from "../wonder/marvel.js";
import { elfScale } from "../crew/updateElf.js";
import { showTip } from "../game/tip.js";
import { nameOf } from "../warmth/warmth.js";
import { playSound } from "../sound/sounds.js";
import { nearestElf } from "./nearestElf.js";

const FIGHT = BONDING.fight;
// the fight: whose turn, the score, our ball in the air
export const fight = { on: false, round: 0, theirs: 0, ours: 0, nextThrowAt: 0, waitingSince: null, ball: null };
// any of the four with its feet on the snow can stop for a snowball fight (it picks up its job after)
const onTheGround = (elf) => !elf.helper && !elf.ill && !elf.leaving && elf.climb <= 0;
const players = () => crew.filter(onTheGround);

export function startSnowballFight(seconds) {
  const thrower = players().find((elf) => elf.personality === "eager") ?? players()[0];
  if (!thrower) return false;   // nobody down: it waits
  Object.assign(fight, { on: true, round: 0, theirs: 0, ours: 0, nextThrowAt: seconds, waitingSince: null, ball: null, starter: thrower });
  showTip(`${nameOf(thrower)} wants a snowball fight! Tap an elf to throw one back.`);
}

// Their throw, then the visitor's turn; after the last round, or if the visitor doesn't play, it's over.
export function stepSnowballFight(seconds) {
  if (!fight.on) return;
  if (fight.ball && seconds - fight.ball.start >= FIGHT.flySeconds) landOurBall(seconds);
  if (fight.waitingSince !== null && seconds - fight.waitingSince > FIGHT.giveUpSeconds) { endFight(); return; }
  if (fight.waitingSince !== null || fight.ball || snowball.flying || seconds < fight.nextThrowAt) return;
  if (fight.round >= FIGHT.rounds) { endFight(); return; }
  const thrower = fight.round === 0 ? fight.starter : players()[Math.floor(Math.random() * players().length)];
  if (!thrower) { endFight(); return; }
  throwAtTheGlass(thrower, seconds);
  fight.theirs += 1;
  fight.round += 1;
  fight.waitingSince = seconds;
}

// a tap near an elf in the fight throws our ball at it
export const fightTargetAt = (x, y) => (fight.on && fight.waitingSince !== null && !fight.ball ? nearestElf(players(), x, y, FIGHT.tapRadius) : null);
export function throwBack(elf, seconds) {
  fight.ball = { target: elf, start: seconds };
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
  showTip(fight.ours >= fight.theirs ? `Snowball fight: ${fight.ours} – ${fight.theirs}. They'll want a rematch.` : "They won the snowball fight. Next time!");
}

// our ball, from the bottom of the glass into the scene, smaller as it goes
export function drawOurSnowball(seconds) {
  if (!fight.ball) return;
  const share = Math.min(1, (seconds - fight.ball.start) / FIGHT.flySeconds);
  const elf = fight.ball.target, scale = elfScale(elf);
  const toY = elf.y - (ELF.legLength + ELF.bodyHeight) * scale;
  const x = innerWidth / 2 + (elf.x - innerWidth / 2) * share, y = innerHeight + 20 + (toY - innerHeight - 20) * share - Math.sin(share * Math.PI) * 120;
  context.save();
  context.fillStyle = "#FBFAFF";
  context.strokeStyle = "rgba(60, 60, 110, 0.5)";
  context.beginPath();
  context.arc(x, y, FIGHT.ballPixels * (1 - share * 0.8), 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}
export const isFighting = () => fight.on;

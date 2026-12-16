import { game } from "../game/gameState.js";
import { DEFENCE } from "../config/defence.js";
import { EXPERIENCE } from "../config/experience.js";
import { ELF } from "../config/elf.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";
import { grainsInBowl } from "./readBowls.js";
import { pointer } from "../input/drag.js";
import { magpies, shooMagpie } from "../threats/magpie/magpies.js";
import { burstFeathers } from "../threats/magpie/drawMagpie.js";
import { speak } from "../speech/voice.js";
import { marvel } from "../wonder/marvel.js";
import { playSound } from "../sound/sounds.js";

const FREE_TASKS = new Set(["rest", "guard", "toPile", "sentry"]);
export const snowballs = [];   // in the air: { from, to, start, magpie, hits }
const handNear = (magpie) => pointer.screen && Math.hypot(pointer.screen.x - magpie.x, pointer.screen.y - magpie.y) < DEFENCE.handCovers;
const isComing = (magpie) => magpie.shooedAt === null && (magpie.stage === "eye" || magpie.stage === "dive") && !magpie.variant.decoy;   // once it has picked its pearl

// Each frame: a magpie nobody has taken on and the hand isn't covering gets the free elf who can be under it soonest.
export function stepDefence(seconds) {
  if (!EXPERIENCE.elvesThrow || (game.phase !== "playing" && game.phase !== "try")) return;   // switched off, or midnight: the thieves are gone
  if (crew.filter((elf) => elf.task === "defend").length >= (game.rush ? DEFENCE.atOnceInRush : DEFENCE.atOnce)) return;
  const open = magpies.filter((magpie) => magpie.stage === "eye" && isComing(magpie) && !magpie.defender && !handNear(magpie));
  for (const magpie of open) {
    const free = crew.filter((elf) => !elf.helper && !elf.ill && elf.climb <= 0 && FREE_TASKS.has(elf.task) && grainsInBowl(elf) === 0 && seconds > (elf.defendRestUntil ?? 0));
    const elf = free.sort((one, other) => Math.abs(one.x - magpie.x) - Math.abs(other.x - magpie.x))[0];
    if (!elf) return;
    Object.assign(elf, { task: "defend", defence: { magpie, since: seconds, throwAt: null }, hole: null, marvel: null, frozenUntil: 0 });   // it stops pointing and runs at once (frozen, it would run on the spot)
    magpie.defender = elf;
    speak(elf, "defend", { group: "defend", urgent: true });
    return;
  }
}

// Run under it, throw, then back to work. If the magpie has gone meanwhile (the hand got it), it stops.
export function updateDefender(elf, walkTowards, deltaSeconds, seconds) {
  const { magpie } = elf.defence;
  if (elf.defence.throwAt === null) {
    if (!isComing(magpie)) { stopDefending(elf, seconds); return; }
    elf.facing = Math.sign(magpie.x - elf.x) || elf.facing;
    if (seconds - elf.defence.since < DEFENCE.thinkSeconds) return;   // it looks up and decides first
    const close = Math.abs(magpie.x - elf.x) < DEFENCE.throwFrom;
    if (!close) walkTowards(elf, magpie.x, deltaSeconds * DEFENCE.runPace);
    if (close || seconds - elf.defence.since > DEFENCE.thinkSeconds + DEFENCE.giveUpSeconds) throwSnowball(elf, magpie, seconds);
    return;
  }
  elf.facing = Math.sign(magpie.x - elf.x) || elf.facing;
  if (seconds > elf.defence.throwAt + DEFENCE.releaseSeconds + DEFENCE.flySeconds) stopDefending(elf, seconds);
}

function throwSnowball(elf, magpie, seconds) {
  elf.defence.throwAt = seconds;
  elf.facing = Math.sign(magpie.x - elf.x) || elf.facing;
  const handY = elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength) * elfScale(elf);
  snowballs.push({ from: { x: elf.x, y: handY }, start: seconds + DEFENCE.releaseSeconds, magpie, by: elf, hits: Math.random() < (DEFENCE.aim[elf.personality] ?? 0.5) });
  setTimeout(() => playSound("whoosh"), DEFENCE.releaseSeconds * 1000);
}

function stopDefending(elf, seconds) {
  if (elf.defence?.magpie) elf.defence.magpie.defender = null;
  Object.assign(elf, { task: elf.sentrySide ? "sentry" : "rest", defence: null, defendRestUntil: seconds + DEFENCE.restSeconds });   // a sentry goes back to its watch
}

// a snowball reaching its magpie: it hits (the magpie drops its pearl and flees, the elf cheers) or misses (it passes, the elf winces)
export function landSnowballs(seconds) {
  for (let index = snowballs.length - 1; index >= 0; index--) {
    const ball = snowballs[index];
    if (seconds < ball.start + DEFENCE.flySeconds) continue;
    snowballs.splice(index, 1);
    const stillThere = ball.magpie.shooedAt === null && ball.magpie.stage !== "flee";
    if (ball.hits && stillThere) {
      burstFeathers(ball.magpie.x, ball.magpie.y, seconds);
      if (shooMagpie(ball.magpie, seconds)) playSound("pop");
      speak(ball.by, "defendHit", { group: "defendResult", urgent: true });
      marvel(ball.by, seconds, { pose: "cheer", duration: 1.2 });
    } else if (stillThere) speak(ball.by, "defendMiss", { group: "defendResult", urgent: true });
  }
}

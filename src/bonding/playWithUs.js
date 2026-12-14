import { BONDING } from "../config/bonding.js";
import { PLAYS } from "../data/plays.js";
import { crew } from "../crew/crew.js";
import { canPlay } from "../play/canPlay.js";
import { marvel } from "../wonder/marvel.js";
import { currentNight } from "../game/chapter.js";
import { showTip } from "../game/tip.js";
import { nameOf } from "../warmth/warmth.js";
import { playSound } from "../sound/sounds.js";
import { nearestElf } from "./nearestElf.js";
import { game } from "../game/gameState.js";

const PLAY = BONDING.play;
// the game going on (which elf, which game, until when it waits), when the next comes, the games already explained
export const play = { elf: null, kind: null, until: 0, nextAt: 0, explained: new Set() };
const between = ([low, high]) => low + Math.random() * (high - low);

// Now and then an elf at rest turns to us and starts a little game: peekaboo, juggling, a wave, a dance. Often on the first nights.
export function stepPlayWithUs(seconds, quiet) {
  if (play.elf && seconds > play.until) { marvel(play.elf, seconds, { pose: "shrug", duration: 1.2, facingUs: true }); play.elf = null; }   // nobody answered
  if (play.elf || !quiet || seconds < play.nextAt || game.phase !== "playing") return;
  play.nextAt = seconds + between(currentNight().bonding ? PLAY.everyBonding : PLAY.everyLater);
  const free = crew.filter((elf) => !elf.helper && !elf.ill && canPlay(elf, seconds));
  const elf = free[Math.floor(Math.random() * free.length)];
  if (!elf) return;
  const kind = PLAYS[Math.floor(Math.random() * PLAYS.length)];
  Object.assign(play, { elf, kind, until: seconds + PLAY.waitSeconds });
  marvel(elf, seconds, { pose: kind.pose, duration: PLAY.waitSeconds, facingUs: true });
  if (!play.explained.has(kind.name)) { play.explained.add(kind.name); showTip(`${nameOf(elf)} ${kind.first}`); }
}

export const playingElfAt = (x, y) => (play.elf && nearestElf([play.elf], x, y, PLAY.tapRadius) ? play.elf : null);

// answered: it does its answer, the others join in their own way
export function answerPlay(seconds) {
  const { elf, kind } = play;
  play.elf = null;
  marvel(elf, seconds, { pose: kind.answer, duration: PLAY.answerSeconds, facingUs: true });
  elf.thankUntil = seconds + PLAY.answerSeconds;
  if (kind.others) for (const other of crew) if (other !== elf && canPlay(other, seconds)) marvel(other, seconds, { pose: kind.others, duration: PLAY.answerSeconds, delay: 0.2, facingUs: true });
  playSound("cheer");
}
export const resetPlay = () => { Object.assign(play, { elf: null, nextAt: 0 }); };

import { REST_DELAY, crew } from "./crew.js";
import { traitsOf } from "./personalities.js";
import { startLap } from "./treeLap.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { game } from "../game/gameState.js";

export const IDLE_DURATION = [3, 6];   // seconds
export const PAIR_IDLES = new Set(["toss", "chat"]);
export function pickWeighted(weights, avoid) {
  const allEntries = Object.entries(weights);
  const entries = allEntries.length > 1 ? allEntries.filter(([name]) => name !== avoid) : allEntries;
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * total;
  for (const [name, weight] of entries) { roll -= weight; if (roll <= 0) return name; }
  return entries[0]?.[0] ?? "sit";
}
const isOnLap = (elf, seconds) => elf.idle?.name === "lap" && seconds < elf.idle.until;
export const isIdleAtHome = (elf) => !elf.helper && elf.task === "rest" && Math.abs(elf.x - elf.home) < 2 && elf.restStyle === "idle";
// at home with nothing to play: the sleepy one sits, the others stand and watch
export const restPose = (elf) => (elf.personality === "sleepy" ? "sit" : "idle");
// each elf home a moment plays on its own, even while the others work
export function updateIdles(seconds) {
  for (const elf of crew) {
    if (isOnLap(elf, seconds)) continue;   // a walk round the tree is never cut short
    if (!isIdleAtHome(elf)) { elf.idle = null; elf.homeSince = null; continue; }
    elf.homeSince ??= seconds;
    if (seconds - elf.homeSince <= REST_DELAY) continue;
    if (elf.idle && seconds < elf.idle.until) continue;
    if (elf.idle?.partner) { elf.idle.partner.idle = null; }
    const picked = pickWeighted(traitsOf(elf).idles, elf.lastIdle);
    const choice = picked === "lap" && game.phase === "playing" ? restPose(elf) : picked;   // no walk behind the tree while the night needs it
    const until = seconds + IDLE_DURATION[0] + Math.random() * (IDLE_DURATION[1] - IDLE_DURATION[0]);
    if (choice === "lap") {
      const someoneWalking = ADDRESS_OPTIONS.orbit || crew.some((other) => isOnLap(other, seconds));   // one walker at a time
      elf.idle = someoneWalking ? { name: restPose(elf), until: seconds + 2 } : startLap(elf, seconds);
      elf.frozenUntil = Math.max(elf.frozenUntil, elf.idle.until);
    } else if (PAIR_IDLES.has(choice)) {
      // needs a partner who is free right now
      // a partner must be free (they happily wake the sleepy one for a game)
      const partner = crew.find((other) => other !== elf && isIdleAtHome(other) && (!other.idle || !other.idle.partner));
      if (!partner) { elf.idle = { name: restPose(elf), until: seconds + 2 }; continue; }
      elf.idle = { name: choice, until, partner, leader: true };
      partner.idle = { name: choice, until, partner: elf, leader: false };
    } else elf.idle = { name: choice, until };
    elf.lastIdle = choice;
  }
}

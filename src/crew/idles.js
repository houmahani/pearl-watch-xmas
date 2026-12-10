import { REST_DELAY, calmTime, crew } from "./crew.js";
import { traitsOf } from "./personalities.js";
import { startLap } from "./treeLap.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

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
export function updateIdles(seconds) {
  // a walk round the tree is never cut short: the elf finishes it, then gets to work
  if (calmTime <= REST_DELAY) { for (const elf of crew) if (!isOnLap(elf, seconds)) elf.idle = null; return; }
  for (const elf of crew) {
    if (!isIdleAtHome(elf)) { elf.idle = null; continue; }
    if (elf.idle && seconds < elf.idle.until) continue;
    if (elf.idle?.partner) { elf.idle.partner.idle = null; }
    const choice = pickWeighted(traitsOf(elf).idles, elf.lastIdle);
    const until = seconds + IDLE_DURATION[0] + Math.random() * (IDLE_DURATION[1] - IDLE_DURATION[0]);
    if (choice === "lap") {
      const someoneWalking = ADDRESS_OPTIONS.orbit || crew.some((other) => isOnLap(other, seconds));   // one walker at a time
      elf.idle = someoneWalking ? { name: "sit", until: seconds + 2 } : startLap(elf, seconds);
      elf.frozenUntil = Math.max(elf.frozenUntil, elf.idle.until);
    } else if (PAIR_IDLES.has(choice)) {
      // needs a partner who is free right now
      // a partner must be free (they happily wake the sleepy one for a game)
      const partner = crew.find((other) => other !== elf && isIdleAtHome(other) && (!other.idle || !other.idle.partner));
      if (!partner) { elf.idle = { name: "sit", until: seconds + 2 }; continue; }
      elf.idle = { name: choice, until, partner, leader: true };
      partner.idle = { name: choice, until, partner: elf, leader: false };
    } else elf.idle = { name: choice, until };
    elf.lastIdle = choice;
  }
}

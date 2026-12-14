import { MAGPIE } from "../../config/magpies.js";
import { crew } from "../../crew/crew.js";
import { traitsOf } from "../../crew/personalities.js";
import { pointer } from "../../input/drag.js";
import { evening } from "../../evening/eveningClock.js";
import { say } from "../../speech/speech.js";

const CALL = MAGPIE.callOut;
let lastCallAt = -Infinity;

// where it is, in a word or two, as an elf would say it
function whereIs(magpie) {
  const across = magpie.x < innerWidth / 3 ? "on the left" : magpie.x > innerWidth * 2 / 3 ? "on the right" : "";
  const up = magpie.y < innerHeight / 3;
  if (up) return across ? `Up ${across}` : "Up there";
  return across ? across[0].toUpperCase() + across.slice(1) : "There";
}

// A magpie is eyeing a pearl: the elf nearest to it calls out to the visitor, only when that helps.
export function callOutMagpie(magpie, seconds) {
  if (magpie.teach || magpie.variant.decoy || seconds - lastCallAt < CALL.cooldownSeconds) return;
  const hand = pointer.screen;
  const handDistance = hand ? Math.hypot(hand.x - magpie.x, hand.y - magpie.y) : Infinity;
  if (handDistance < CALL.nearPixels) return;   // the visitor is already on it
  const hardToSee = evening.progress >= CALL.nightFrom || magpie.variant.faint || magpie.variant.quiet;
  if (!hardToSee && handDistance < CALL.farPixels) return;
  const elf = crew.filter((candidate) => !candidate.helper && !candidate.ill).sort(   // a shout needs no free hands: up a ladder too
(one, other) => Math.abs(one.x - magpie.x) - Math.abs(other.x - magpie.x))[0];
  if (!elf || Math.random() > traitsOf(elf).helpful) return;   // the helpful ones call out more readily
  lastCallAt = seconds;
  say(elf, `Magpie! ${whereIs(magpie)}!`, 2.2);
}
export const resetCallOut = () => { lastCallAt = -Infinity; };

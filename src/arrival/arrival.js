import { ARRIVAL } from "../config/arrival.js";
import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";
import { pointer } from "../input/drag.js";

const state = { since: null, handSince: null, noticedAt: null, done: false };
const onTheGround = () => crew.filter((elf) => !elf.helper && !elf.ill && elf.climb <= 0);
const findElf = (personality) => onTheGround().find((elf) => elf.personality === personality);

// the hand appears: all four stop and turn to it, each its own way
function noticeTheHand(seconds) {
  state.noticedAt = seconds;
  onTheGround().forEach((elf, order) => marvel(elf, seconds, { pose: ARRIVAL.noticePoses[elf.personality] ?? "wave", duration: ARRIVAL.noticeSeconds, delay: order * 0.25, facingUs: true }));
  speak(findElf("eager") ?? onTheGround()[0], "noticed", { urgent: true });
}

// The first seconds, before any card: the elves notice us, then the opening card. Returns true when it is time for it.
export function stepArrival(seconds) {
  if (state.done) return false;
  state.since ??= seconds;
  if (pointer.screen && state.handSince === null) state.handSince = seconds;
  if (state.noticedAt === null && state.handSince !== null && seconds - state.handSince > ARRIVAL.noticeAfter) noticeTheHand(seconds);
  const cardDue = state.noticedAt !== null ? seconds - state.noticedAt > ARRIVAL.cardAfterNotice : seconds - state.since > ARRIVAL.cardAfterArrival;
  if (cardDue) state.done = true;
  return cardDue;
}

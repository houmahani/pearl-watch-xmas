import { ARRIVAL } from "../config/arrival.js";
import { GRID } from "../config/grid.js";
import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";
import { pointer, screenToCell } from "../input/drag.js";
import { hand } from "../visitor/handIntent.js";
import { initialTree } from "../sand/grid.js";

const state = { since: null, handSince: null, noticedAt: null, warned: false, brokeAt: null, done: false };
const onTheGround = () => crew.filter((elf) => !elf.helper && !elf.ill && elf.climb <= 0);
const findElf = (personality) => onTheGround().find((elf) => elf.personality === personality);

function isOverTree() {
  const cell = screenToCell(pointer.screen.x, pointer.screen.y);
  if (cell.x <= 0 || cell.x >= GRID.width || cell.y <= 0 || cell.y >= GRID.height) return false;
  return initialTree.homeMask[Math.floor(cell.y) * GRID.width + Math.floor(cell.x)] === 1;
}
// the hand appears: all four stop and turn to it, each its own way
function noticeTheHand(seconds) {
  state.noticedAt = seconds;
  onTheGround().forEach((elf, order) => marvel(elf, seconds, { pose: ARRIVAL.noticePoses[elf.personality] ?? "wave", duration: ARRIVAL.noticeSeconds, delay: order * 0.25, facingUs: true }));
  speak(findElf("eager") ?? onTheGround()[0], "noticed", { urgent: true });
}

// The first seconds, before any card: returns true when it is time for the opening card.
export function stepArrival(seconds) {
  if (state.done) return false;
  state.since ??= seconds;
  if (pointer.screen && state.handSince === null) state.handSince = seconds;
  if (state.noticedAt === null && state.handSince !== null && seconds - state.handSince > ARRIVAL.noticeAfter) noticeTheHand(seconds);
  if (state.noticedAt !== null && !state.warned && state.brokeAt === null && seconds - state.noticedAt > ARRIVAL.warnAfter && pointer.screen && isOverTree()) {
    state.warned = speak(findElf("perfectionist") ?? onTheGround()[0], "dontTouch", { urgent: true });
  }
  if (hand.breaking && state.brokeAt === null) state.brokeAt = seconds;
  const cardDue = state.brokeAt !== null ? seconds - state.brokeAt > ARRIVAL.cardAfterBreak
    : state.noticedAt !== null ? seconds - state.noticedAt > ARRIVAL.cardAfterNotice
    : seconds - state.since > ARRIVAL.cardAfterArrival;
  if (cardDue) state.done = true;
  return cardDue;
}

import { fight, fightTargetAt, stepSnowballFight, throwBack, drawOurSnowball } from "./snowballFight.js";
import { answerCocoa, cocoa, cocoaAt, drawCocoa, stepCocoa } from "./cocoa.js";
import { catchDroppedPearl, droppedPearlAt, stepClumsyDrop } from "./clumsyDrop.js";
import { dozerAt, wakeTheDozer } from "./dozing.js";
import { answerPlay, playingElfAt, resetPlay, stepPlayWithUs } from "./playWithUs.js";
import { meeting } from "./meetTheCrew.js";

// Time with the elves, all together: what a tap can reach, what it does, each frame's step and drawing.
export function bondingAt(x, y) {
  const target = fightTargetAt(x, y);
  if (target) return { kind: "throwBack", elf: target };
  if (playingElfAt(x, y)) return { kind: "playBack" };
  const pearl = droppedPearlAt(x, y);
  if (pearl) return { kind: "dropped", pearl };
  return cocoaAt(x, y) ?? dozerAt(x, y);
}
export function answerBonding(found, seconds) {
  if (found.kind === "throwBack") throwBack(found.elf, seconds);
  else if (found.kind === "dropped") catchDroppedPearl(found.pearl, seconds);
  else if (found.kind === "cocoa" || found.kind === "giveCocoa") answerCocoa(found, seconds);
  else if (found.kind === "dozer") wakeTheDozer(found.elf, seconds);
  else if (found.kind === "playBack") answerPlay(seconds);
}
export function stepBonding(seconds, deltaSeconds) {
  stepSnowballFight(seconds);
  stepCocoa(seconds);
  stepClumsyDrop(deltaSeconds);
  stepPlayWithUs(seconds, bondingBusy(seconds));
}
// a moment with the elves is on: no new magpie meanwhile on a bonding night, no little game on top
export const bondingBusy = (seconds) => fight.on || cocoa.state !== "none" || seconds < meeting.until;
export function drawBonding(seconds) {
  drawCocoa(seconds);
  drawOurSnowball(seconds);
}
export function resetBonding() {
  fight.on = false;
  fight.ball = null;
  cocoa.state = "none";
  resetPlay();
}

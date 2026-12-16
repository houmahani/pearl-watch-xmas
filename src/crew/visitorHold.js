import { TEAMWORK } from "../config/teamwork.js";
import { pointer } from "../input/drag.js";
import { requests } from "./board.js";
import { crew } from "./crew.js";
import { game } from "../game/gameState.js";
import { say } from "../speech/speech.js";
import { noteHelpEvidence } from "../visitor/visitorBelief.js";
import { groundScreenY } from "../world/screenMapping.js";
import { drawCatchRing } from "../play/drawCatchRing.js";
import { drawHandWord } from "../draw/drawHandWord.js";
import { pressureNow } from "../game/director.js";
import { magpies } from "../threats/magpie/magpies.js";
import { flight } from "../bird/bird.js";

const HOLD = TEAMWORK.visitor;
const ON_LADDER = new Set(["climbUp", "paint", "waitSand"]);
const ASK_WORDS = "Hold my ladder?";
const THANKS_WORDS = "Thank you!";
export const visitorHold = { climber: null, lastAskAt: -Infinity };
const someoneAsks = () => visitorHold.climber !== null || crew.some((elf) => elf.asksUs);
const now = () => performance.now() / 1000;
const nobodyCame = (elf) => requests.some((request) => request.kind === "holdLadder" && request.from === elf && !request.takenBy);
// the elf picks its moment: early in the night, with no magpie and no bird about, when our hand is free
const goodMomentToAsk = () => pressureNow() < HOLD.easyUntil && !magpies.some((magpie) => magpie.stage !== "flee") && !flight.flying;
const isAsking = (elf) => elf.asksUs && elf.onLadder && ON_LADDER.has(elf.task);

// An elf up a tall ladder that nobody came to hold asks us; a press kept on its ladder holds it (faster, and it can't fall), released, it isn't.
export function stepVisitorHold() {
  for (const elf of crew) {
    const mayAsk = !game.rush && goodMomentToAsk() && !someoneAsks() && now() - visitorHold.lastAskAt > HOLD.askEverySeconds;   // once in a while, one at a time: we can't hold them all
    if (mayAsk && !elf.asksUs && elf.onLadder && ON_LADDER.has(elf.task) && nobodyCame(elf) && now() - (elf.askedHoldAt ?? Infinity) > HOLD.askVisitorAfter) {
      elf.askedHoldAt = Infinity;   // one try per climb
      if (Math.random() > HOLD.askChance) continue;
      Object.assign(elf, { asksUs: true });
      visitorHold.lastAskAt = now();
      say(elf, ASK_WORDS, 3, { urgent: true });
    }
    if (elf.asksUs && !(elf.onLadder && ON_LADDER.has(elf.task))) elf.asksUs = false;
  }
  const climber = visitorHold.climber;
  if (!climber) return;
  const stillUp = climber.onLadder && ON_LADDER.has(climber.task);
  if (pointer.down && stillUp) { climber.heldByVisitor = true; return; }
  climber.heldByVisitor = false;
  visitorHold.climber = null;
  if (!stillUp) { say(climber, THANKS_WORDS, 2, { urgent: true }); noteHelpEvidence(now()); }
}

// a press on the ladder of an elf asking us
export function askingLadderAt(x, y) {
  return crew.find((elf) => isAsking(elf) && Math.abs(elf.x - x) < HOLD.reachPixels && y < groundScreenY() + HOLD.reachPixels) ?? null;
}
export function holdLadderFor(climber) { visitorHold.climber = climber; climber.asksUs = false; }

// where to press: a ring at the ladder's foot and "hold me!", or "holding…" while we do
export function drawVisitorHold(seconds) {
  const footY = groundScreenY() - HOLD.ringPixels;
  for (const elf of crew) {
    const held = visitorHold.climber === elf;
    if (!held && !isAsking(elf)) continue;
    drawCatchRing(elf.x, footY, seconds, HOLD.ringPixels);
    drawHandWord(held ? HOLD.holdingWords : HOLD.words, elf.x, footY + HOLD.ringPixels + HOLD.wordPixels, HOLD.wordPixels);
  }
}

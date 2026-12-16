import { BIRD } from "../config/bird.js";
import { BIRD_LINES } from "../data/birdLines.js";
import { crew } from "../crew/crew.js";
import { brokenByWorldInAll } from "../crew/readWork.js";
import { say } from "../speech/speech.js";
import { cellToScreen } from "../world/screenMapping.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { nameOf } from "../warmth/warmth.js";
import { birdOnScreen, flight } from "./bird.js";
import { game } from "../game/gameState.js";

const TALK = BIRD.talk;
const REPAIR_TASKS = new Set(["toPile", "catchFalling"]);
// one flock: when it came on screen, the world's grains broken before it, whether it was spotted, when it left, the grains it cost
const talk = { seenAt: null, brokenBefore: 0, spotted: false, goneAt: null, lost: 0, fixer: null };
const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
const onTheGround = (elf) => !elf.helper && !elf.ill && elf.climb <= 0;
const treeX = () => cellToScreen(treeGeometry().centreX, 0).x;

// A flock crosses: an elf at rest spots it ("Ooh, little birds!"); once it has gone, the elf who sets off to repair says how many grains it cost, to the grain (the GPU's count).
export function stepBirdTalk(seconds) {
  if (game.phase !== "playing" && game.phase !== "try") return;   // midnight: the finale has the stage
  if (talk.seenAt === null && birdOnScreen() && flight.birds.length > 1) Object.assign(talk, { seenAt: seconds, brokenBefore: brokenByWorldInAll(), spotted: false, goneAt: null, fixer: null });
  if (talk.seenAt === null) return;
  if (!talk.spotted && seconds - talk.seenAt > TALK.spotAfter) spot();
  talk.fixer ??= crew.find((elf) => REPAIR_TASKS.has(elf.task)) ?? null;   // the first to set off: it is the one who says it
  if (talk.goneAt === null && !flight.flying) talk.goneAt = seconds;
  if (talk.goneAt === null || seconds - talk.goneAt < TALK.readDelay) return;
  talk.lost = brokenByWorldInAll() - talk.brokenBefore;
  if (talk.lost <= 0) { talk.seenAt = null; return; }   // they missed the tree: nothing to fix
  const fixer = talk.fixer
    ?? (seconds - talk.goneAt > TALK.fixerWait ? crew.filter(onTheGround).sort((one, other) => Math.abs(one.x - treeX()) - Math.abs(other.x - treeX()))[0] : null);
  if (!fixer) return;
  say(fixer, BIRD_LINES.fix(talk.lost, fixer.task !== "rest"), TALK.sayingSeconds, { urgent: true });
  if (import.meta.env.DEV) console.log(`[bird] the flock knocked ${talk.lost} grains loose (GPU count); ${nameOf(fixer)} fixes it`);
  talk.seenAt = null;
}

function spot() {
  talk.spotted = true;
  const resting = crew.filter((elf) => onTheGround(elf) && elf.task === "rest");
  const spotter = resting[Math.floor(Math.random() * resting.length)];
  if (spotter) say(spotter, pick(BIRD_LINES.spot), TALK.sayingSeconds, { urgent: true });
}

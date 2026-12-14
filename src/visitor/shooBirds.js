import { crew } from "../crew/crew.js";
import { pointer } from "../input/drag.js";
import { flight, shooBirds } from "../bird/bird.js";
import { noteHelpEvidence } from "./visitorBelief.js";
import { thankElf } from "./thank.js";
import { cheerTheSave } from "../game/cheerTheSave.js";
import { countTonight } from "../game/nightTally.js";

// A press on a bird shoos the whole flight before it reaches the tree: it counts as helping, and the elf nearest the birds waves its thanks.
export function answerBirdShoo(seconds) {
  const press = pointer.press;
  if (press?.intent !== "shooBird" || press.shooNoted) return;
  press.shooNoted = true;
  shooBirds(seconds);
  const birdX = flight.birds[0]?.x ?? innerWidth / 2;
  cheerTheSave(birdX, seconds);
  countTonight("flockTurned");
  const nearest = crew.filter((elf) => elf.task === "rest").sort((one, other) => Math.abs(one.x - birdX) - Math.abs(other.x - birdX))[0];
  if (nearest) thankElf(nearest, seconds);
}

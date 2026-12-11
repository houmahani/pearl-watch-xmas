import { crew } from "../crew/crew.js";
import { pointer } from "../input/drag.js";
import { flight, shooBirds } from "../bird/bird.js";
import { noteHelpEvidence } from "./visitorBelief.js";
import { thankElf } from "./thank.js";

// A press on a bird shoos the whole flight before it reaches the tree: it counts as helping, and the elf nearest the birds waves its thanks.
export function answerBirdShoo(seconds) {
  const press = pointer.press;
  if (press?.intent !== "shooBird" || press.shooNoted) return;
  press.shooNoted = true;
  shooBirds(seconds);
  noteHelpEvidence(seconds);
  const birdX = flight.birds[0]?.x ?? innerWidth / 2;
  const nearest = crew.filter((elf) => elf.task === "rest").sort((one, other) => Math.abs(one.x - birdX) - Math.abs(other.x - birdX))[0];
  if (nearest) thankElf(nearest, seconds);
}

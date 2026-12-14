import { WARMTH } from "../config/warmth.js";
import { LETTERS } from "../data/letters.js";
import { run } from "../game/chapter.js";
import { departed, nameOf } from "./warmth.js";

// The postcard from an elf who left, on the midnight card a few nights later (once): a few words in its own hand.
export function letterTonight() {
  const writer = departed.find((elf) => run.nightIndex - elf.leftOnNight === WARMTH.letterAfter);
  if (!writer) return null;
  const letter = document.createElement("div");
  letter.className = "card-letter";
  letter.append(
    Object.assign(document.createElement("p"), { className: "letter-from", textContent: `A stamp from ${nameOf(writer).toLowerCase()}:` }),
    Object.assign(document.createElement("p"), { className: "letter-words", textContent: `“${LETTERS[writer.personality] ?? LETTERS.eager}”` }),
  );
  return letter;
}

import { HELPED_REACTIONS } from "../config/wonder.js";
import { crew } from "../crew/crew.js";
import { marvel, isMarvelling } from "./marvel.js";

// The visitor has helped: besides the one who waves its thanks, another elf at rest answers in its own way, facing us.
export function answerHelp(thankedElf, seconds) {
  const free = crew.filter((elf) => elf !== thankedElf && !elf.helper && elf.task === "rest" && elf.climb <= 0 && !isMarvelling(elf, seconds) && HELPED_REACTIONS[elf.personality]);
  const elf = free[Math.floor(Math.random() * free.length)];
  if (!elf) return;
  const reaction = HELPED_REACTIONS[elf.personality];
  marvel(elf, seconds, { pose: reaction.pose, duration: reaction.seconds, delay: 0.4, facingUs: true });
}

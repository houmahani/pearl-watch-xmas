import { crew } from "./crew.js";

// The nearest of the four to this elf (not a helper, not ill), so a request names someone: "Pip, hold it?" reads as said to Pip, not to us.
export function nearestFriend(elf) {
  const friends = crew.filter((other) => other !== elf && !other.helper && !other.ill);
  return friends.sort((one, other) => Math.abs(one.x - elf.x) - Math.abs(other.x - elf.x))[0] ?? null;
}

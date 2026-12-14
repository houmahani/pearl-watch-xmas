// The elves that can stop for a moment to play with the visitor: on the ground, hands free (at rest, on guard, or on their way to fetch a pearl).
const PAUSABLE = new Set(["rest", "guard", "pearlFetch"]);
export const canPlay = (elf, seconds) => !elf.helper && PAUSABLE.has(elf.task) && elf.climb <= 0 && seconds >= elf.frozenUntil;

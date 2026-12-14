// An elf stops to marvel or react: what it does (a pose), from when to when, where it looks (a screen x, or null to face us).
export function marvel(elf, seconds, { pose, duration, delay = 0, lookX = null, facingUs = false, scene = {} }) {
  elf.marvel = { pose, start: seconds + delay, until: seconds + delay + duration, lookX, facingUs, scene };
  elf.frozenUntil = Math.max(elf.frozenUntil, elf.marvel.until);
}
export const isMarvelling = (elf, seconds) => elf.marvel && seconds >= elf.marvel.start && seconds < elf.marvel.until;

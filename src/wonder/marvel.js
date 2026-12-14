// An elf stops to marvel or react: what it does (a pose), from when to when, where it looks (a screen x, or null to face us).
export function marvel(elf, seconds, { pose, duration, delay = 0, lookX = null, facingUs = false, scene = {} }) {
  elf.marvel = { pose, start: seconds + delay, until: seconds + delay + duration, lookX, facingUs, scene, next: [] };
  elf.frozenUntil = Math.max(elf.frozenUntil, elf.marvel.until);
}
// One pose after the other (awe, then its own reaction): each step { pose, duration, lookX, facingUs }, the first after delay.
export function marvelInTurn(elf, seconds, steps, delay = 0) {
  const [first, ...rest] = steps;
  marvel(elf, seconds, { ...first, delay });
  elf.marvel.next = rest;
  elf.frozenUntil = Math.max(elf.frozenUntil, elf.marvel.until + rest.reduce((sum, step) => sum + step.duration, 0));
}
// is it marvelling now (moving on to its next pose when one ends)?
export function isMarvelling(elf, seconds) {
  const current = elf.marvel;
  if (current && seconds >= current.until && current.next?.length) {
    const [step, ...rest] = current.next;
    elf.marvel = { lookX: null, facingUs: false, scene: {}, ...step, start: current.until, until: current.until + step.duration, next: rest };
  }
  return Boolean(elf.marvel) && seconds >= elf.marvel.start && seconds < elf.marvel.until;
}

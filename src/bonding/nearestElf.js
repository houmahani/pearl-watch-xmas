const CHEST_PIXELS = 30;   // a tap is measured from the elf's chest, not its feet

// The elf closest to a tap, within reach (px), or null.
export function nearestElf(elves, x, y, reach) {
  let nearest = null, nearestDistance = reach;
  for (const elf of elves) {
    const distance = Math.hypot(elf.x - x, elf.y - CHEST_PIXELS - y);
    if (distance < nearestDistance) { nearest = elf; nearestDistance = distance; }
  }
  return nearest;
}

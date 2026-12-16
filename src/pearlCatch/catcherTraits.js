import { CATCHER_TRAITS } from "../config/pearlCatch.js";
import { ELF } from "../config/elf.js";
import { elfScale } from "../crew/updateElf.js";

const FREE_TASKS = new Set(["rest", "sentry", "guard"]);
// how this elf goes for a pearl (config/pearlCatch.js)
export const catcherTraitsOf = (elf) => CATCHER_TRAITS[elf.personality] ?? CATCHER_TRAITS.eager;
// on the ground, on its feet, hands free: at rest (a little reaction it is playing doesn't hold it back: a falling pearl snaps it out), or on its way to fetch a pearl
export const isFreeToCatch = (elf, seconds) => !elf.helper && !elf.ill && !elf.leaving && elf.climb <= 0 && !elf.onLadder && elf.carrying === 0 && !(seconds < (elf.tripUntil ?? -Infinity))
  && (FREE_TASKS.has(elf.task) || elf.task === "pearlFetch");
// where its open hands are (screen y), arms up
export const handsY = (elf) => elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength) * elfScale(elf);

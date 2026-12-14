import { pearls } from "../pearls/pearls.js";
import { crew } from "../crew/crew.js";
import { coreElves, departed } from "../warmth/warmth.js";
import { run } from "./chapter.js";

// What the run was at the start of tonight, so a fall restarts tonight, not the 17th: the pearls, and each elf's cold, sickness, grudge, or absence.
const STEADY_PEARLS = new Set(["hung", "lost", "given", "later"]);   // anything in motion goes back to the basket
const ELF_FIELDS = ["chill", "coldPace", "ill", "leftOut"];
let saved = null;

export function saveCheckpoint() {
  saved = {
    nightIndex: run.nightIndex,
    nudge: run.nudge,
    pearls: pearls.map((pearl) => (STEADY_PEARLS.has(pearl.state) ? pearl.state : "basket")),
    elves: Object.fromEntries(coreElves().map((elf) => [elf.index, Object.fromEntries(ELF_FIELDS.map((field) => [field, elf[field]]))])),
    departed: departed.map((elf) => ({ index: elf.index, leftOnNight: elf.leftOnNight, homeSpot: elf.homeSpot })),
  };
}
export const hasCheckpoint = () => saved !== null;
export const checkpointNight = () => saved?.nightIndex ?? 0;

// after the run has been reset (everyone back, warm): put tonight's start back
export function restoreCheckpoint() {
  if (!saved) return;
  run.nightIndex = saved.nightIndex;
  run.nudge = saved.nudge;
  pearls.forEach((pearl, index) => Object.assign(pearl, { state: saved.pearls[index], carrier: null, flight: null, offer: null, eyedBy: null }));
  for (const elf of crew) Object.assign(elf, saved.elves[elf.index] ?? {});
  for (const gone of saved.departed) {
    const elf = crew.find((candidate) => candidate.index === gone.index);
    if (!elf) continue;
    crew.splice(crew.indexOf(elf), 1);
    Object.assign(elf, { leaving: false, leftOnNight: gone.leftOnNight, homeSpot: gone.homeSpot });
    departed.push(elf);
  }
}
export const forgetCheckpoint = () => { saved = null; };

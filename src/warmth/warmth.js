import { WARMTH } from "../config/warmth.js";
import { SETTINGS } from "../config/settings.js";
import { crew } from "../crew/crew.js";
import { REST_TASKS } from "../crew/updateElf.js";
import { pearlScore } from "../pearls/pearls.js";
import { CHARACTERS } from "../data/characters.js";
import { noteBreakEvidence } from "../visitor/visitorBelief.js";
import { run } from "../game/chapter.js";

// The four of the crew still here (the helpers have no say), and those who went home.
export const departed = [];
export const coreElves = () => crew.filter((elf) => !elf.helper).sort((one, other) => one.index - other.index);
export const nameOf = (elf) => CHARACTERS[elf.index % CHARACTERS.length].name;
export const traitOf = (elf) => CHARACTERS[elf.index % CHARACTERS.length].title.toLowerCase();

// How many elves tonight's light keeps warm: one per share of the pearls brought, counting every pearl not stolen.
export function warmPlaces() {
  const score = pearlScore();
  if (score.brought === 0) return SETTINGS.crewSize;
  const pearlsPerElf = score.brought / SETTINGS.crewSize;
  return Math.floor((score.brought - score.lost - score.given) / pearlsPerElf + 1e-6);
}

// Midnight: the chosen ones sleep warm and get better; the others spend another night in the cold. Returns what the visitor should hear about it.
export function spendTheNight(warmOnes) {
  const news = [];
  for (const elf of coreElves()) {
    if (warmOnes.has(elf) || elf.cocoa) {
      elf.cocoa = false;
      Object.assign(elf, { chill: 0, ill: false, coldPace: 1, leftOut: Math.max(0, elf.leftOut - 1) });   // slowly forgiven
      continue;
    }
    elf.chill += 1;
    elf.leftOut += 1;
    noteBreakEvidence(WARMTH.coldShoulderWorth);   // the others saw who you left out
    if (elf.leftOut === WARMTH.resentAfter && elf.chill < WARMTH.leaveAfter) news.push(`${nameOf(elf)} won't look at you any more.`);
    elf.coldPace = WARMTH.coldPace;
    if (elf.chill >= WARMTH.leaveAfter) {
      Object.assign(elf, { leaving: true, ill: false, frozenUntil: 0, homeSpot: elf.home, leftOnNight: run.nightIndex, home: elf.x < innerWidth / 2 ? -WARMTH.leaveMargin : innerWidth + WARMTH.leaveMargin });
      if (REST_TASKS.has(elf.task)) elf.task = "rest";
      news.push(`${nameOf(elf)} has had enough of the cold and goes home.`);
    } else if (elf.chill >= WARMTH.illAfter) {
      elf.ill = true;
      if (REST_TASKS.has(elf.task)) elf.task = "rest";
      news.push(`${nameOf(elf)} caught a cold and can't work.`);
    } else news.push(`${nameOf(elf)} shivers: slower tonight.`);
  }
  return news;
}

// A fresh run: everyone back, warm.
export function bringEveryoneBack() {
  crew.push(...departed);
  departed.length = 0;
  const helpers = crew.filter((elf) => elf.helper);
  for (const helper of helpers) crew.splice(crew.indexOf(helper), 1);
  crew.sort((one, other) => one.index - other.index);
}
if (import.meta.env.DEV) window.warmth = { crew, departed, spendTheNight, coreElves };   // debug: the cold

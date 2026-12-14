import { CHAPTERS } from "../data/chapters.js";
import { GAME } from "../config/game.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// Tonight's chapter: from the date (the 17th is night 1, the 24th the last), or ?chapter=3; before the 17th, night 1.
function pickChapter() {
  if (ADDRESS_OPTIONS.chapter) return Math.min(CHAPTERS.length, Math.max(1, ADDRESS_OPTIONS.chapter));
  const today = new Date();
  const night = today.getMonth() === 11 ? today.getDate() - GAME.firstDecember + 1 : 1;
  return Math.min(CHAPTERS.length, Math.max(1, night));
}
export const chapter = CHAPTERS[pickChapter() - 1];
// every threat known tonight: this chapter's and all the earlier ones'
export const knownThreats = CHAPTERS.slice(0, chapter.night).map((entry) => entry.threat).filter(Boolean);

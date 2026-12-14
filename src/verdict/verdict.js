import { VERDICTS } from "../data/verdicts.js";
import { VERDICT } from "../config/verdict.js";

const verdictElement = document.getElementById("verdict");
const state = { shownAt: -Infinity, waiting: null, lastLines: {} };

// a line for this verdict, never the same one twice in a row
function pickLine(label) {
  const lines = VERDICTS[label] ?? [];
  const choices = lines.filter((line) => line !== state.lastLines[label]);
  const line = choices[Math.floor(Math.random() * choices.length)] ?? lines[0];
  state.lastLines[label] = line;
  return line;
}

// The elves changed their mind: say so (or keep it for when the last line has had its time).
export function announceVerdict(label) { state.waiting = label; }
// a line of its own (a tip), said right away
export function announceLine(text) { state.waiting = { text }; state.shownAt = -Infinity; }

export function stepVerdict(seconds) {
  if (seconds - state.shownAt > VERDICT.showSeconds) verdictElement.classList.remove("shown");
  if (!state.waiting || seconds - state.shownAt < VERDICT.quietSeconds) return;
  verdictElement.textContent = state.waiting.text ?? pickLine(state.waiting);
  verdictElement.classList.add("shown");
  state.shownAt = seconds;
  state.waiting = null;
}

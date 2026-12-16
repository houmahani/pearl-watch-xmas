import { VERDICTS } from "../data/verdicts.js";
import { VERDICT } from "../config/verdict.js";
import { EXPERIENCE } from "../config/experience.js";

const verdictElement = document.getElementById("verdict");
const state = { shownAt: -Infinity, waiting: null, lastLines: {}, lines: [], lineShownAt: -Infinity };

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
// a line of its own (a tip, news of the elves), said as soon as the one before has been read
export function announceLine(text) { state.lines.push(text); }

// the line sits just under the date card, top left
function placeUnderHud() {
  const hud = document.getElementById("hud");
  if (hud && !hud.hidden) verdictElement.style.setProperty("--under-hud", `${hud.getBoundingClientRect().bottom + 10}px`);
}

export function stepVerdict(seconds) {
  if (!EXPERIENCE.lines) { state.lines.length = 0; state.waiting = null; return; }   // switched off
  placeUnderHud();
  if (state.lines.length && seconds - state.lineShownAt > VERDICT.lineSeconds) {
    verdictElement.textContent = state.lines.shift();
    verdictElement.classList.add("shown");
    state.shownAt = state.lineShownAt = seconds;
    return;
  }
  if (seconds - state.shownAt > VERDICT.showSeconds) verdictElement.classList.remove("shown");
  if (!state.waiting || seconds - state.shownAt < VERDICT.quietSeconds) return;
  verdictElement.textContent = state.waiting.text ?? pickLine(state.waiting);
  verdictElement.classList.add("shown");
  state.shownAt = seconds;
  state.waiting = null;
}

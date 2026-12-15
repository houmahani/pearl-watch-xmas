import { VOICE } from "../config/voice.js";
import { VOICES } from "../data/voices.js";
import { say } from "./speech.js";
import { nameOf } from "../warmth/warmth.js";

const now = () => performance.now() / 1000;
const state = { lastAt: -Infinity, lastByGroup: {} };

// fills {name} and {grains}
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => (key === "name" ? nameOf(values.other) : values[key] ?? match));

// An elf says something about what just happened, rarely: one bubble at a time, each kind of thing not too often. Helpers never speak.
// group: which cooldown and chance it uses; urgent: it may cut in. Returns whether it spoke.
export function speak(elf, linesName, { group = linesName, urgent = false, ...values } = {}) {
  if (!elf || elf.helper || elf.ill) return false;
  const time = now();
  if (!urgent && time - state.lastAt < VOICE.gapSeconds) return false;
  if (time - (state.lastByGroup[group] ?? -Infinity) < (VOICE.cooldowns[group] ?? 0)) return false;
  if (Math.random() > (VOICE.chances[group] ?? 1)) return false;
  const lines = VOICES[linesName];
  if (!lines || (!values.other && lines.some((line) => line.includes("{name}")))) return false;   // a line naming someone needs someone
  if (!say(elf, fill(lines[Math.floor(Math.random() * lines.length)], values), undefined, { urgent })) return false;
  state.lastAt = state.lastByGroup[group] = time;
  return true;
}

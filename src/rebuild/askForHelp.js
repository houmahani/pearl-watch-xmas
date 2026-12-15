import { REBUILD } from "../config/rebuild.js";
import { MAKER } from "../config/grid.js";
import { REBUILD_LINES } from "../data/rebuildLines.js";
import { pointer, screenToCell } from "../input/drag.js";
import { say } from "../speech/speech.js";
import { nameOf } from "../warmth/warmth.js";
import { noteHelpEvidence } from "../visitor/visitorBelief.js";
import { showTip } from "../game/tip.js";
import { conductors, handsOf } from "./conductors.js";
import { playSound } from "../sound/sounds.js";
import { hasKeyboard } from "../helpers/device.js";

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
export const helpState = { asked: null, startedAt: null, keyPresses: 0 };
const isRebuildingNow = () => conductors.parts.length > 0;

// the space bar helps too (a tap anywhere does the same)
addEventListener("keydown", (event) => {
  if (event.code !== "Space" || !isRebuildingNow()) return;
  event.preventDefault();
  if (!event.repeat) helpState.keyPresses += 1;
});

// the part furthest behind for its pace: the one that will need help
const slowestPart = () => conductors.parts.filter((part) => !part.helper).sort((one, other) => one.pace - other.pace)[0];
const askerFor = (part) => part.elf ?? conductors.parts.map((other) => other.elf).filter(Boolean)[0];

// The slowest asks us; every tap (or space) pulls a handful of its grains home through our hand. Nobody answers: a friend done with its own part steps in.
export function stepAskForHelp(seconds) {
  const presses = pointer.taps.length + helpState.keyPresses;
  pointer.taps.length = 0;
  helpState.keyPresses = 0;
  if (!helpState.asked) {
    helpState.startedAt ??= seconds;
    if (seconds - helpState.startedAt > REBUILD.askAfter) ask();
    return;
  }
  const part = helpState.asked;
  if (part.uniforms.progress.value >= 1) { if (askerFor(part)) askerFor(part).rebuildAsking = false; return; }
  if (presses > 0 && part.helper !== null && part.helper !== "visitor") return;   // a friend has it now
  if (presses > 0) {
    if (part.helper === null) helpWith(part, "visitor", seconds);
    part.boost = Math.min(REBUILD.tapBoostMax, (part.boost ?? 0) + presses * REBUILD.tapBoost);
    playSound("chime", Math.min(8, Math.round(part.uniforms.progress.value * 8)));
    return;
  }
  const friend = part.helper === null && conductors.parts.find((other) => other.done && other.elf && other !== part)?.elf;
  if (friend) helpWith(part, friend, seconds);
}

function ask() {
  helpState.asked = slowestPart();
  const asker = askerFor(helpState.asked);
  if (!asker) return;
  say(asker, pick(REBUILD_LINES.ask), 3, { urgent: true });
  asker.rebuildAsking = true;
  showTip((hasKeyboard() ? REBUILD_LINES.askTipKeyboard : REBUILD_LINES.askTip).replace("{name}", nameOf(asker)));
}

function helpWith(part, helper, seconds) {
  part.helper = helper;
  const uniforms = part.uniforms;
  uniforms.secondFrom.value = uniforms.progress.value * REBUILD.spread + 0.001;
  uniforms.secondShare.value = REBUILD.secondShare;
  uniforms.secondMaker.value = helper === "visitor" ? MAKER.visitor : helper.index + 1;
  const asker = askerFor(part);
  if (asker) asker.rebuildAsking = false;
  if (helper === "visitor") { noteHelpEvidence(seconds); if (asker) say(asker, pick(REBUILD_LINES.thanks), 2.5, { urgent: true }); return; }
  part.pace += REBUILD.helpPace;
  say(helper, part.elf ? REBUILD_LINES.friend.replace("{name}", nameOf(part.elf)) : REBUILD_LINES.friendNobody.replace("{part}", REBUILD_LINES.partNames[part.zone]), 2.5, { urgent: true });
}

// where the helper's share flies through: our hand, or the friend's raised hands
export function stepHelperHands() {
  for (const part of conductors.parts) {
    if (!part.helper) continue;
    const at = part.helper === "visitor" ? pointer.screen : handsOf(part.helper);
    if (!at) continue;
    const cell = screenToCell(at.x, at.y);
    part.uniforms.secondControl.value.set(cell.x, cell.y);
  }
}
export function resetAskForHelp() { Object.assign(helpState, { asked: null, startedAt: null, keyPresses: 0 }); }

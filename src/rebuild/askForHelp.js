import { REBUILD } from "../config/rebuild.js";
import { MAKER } from "../config/grid.js";
import { REBUILD_LINES } from "../data/rebuildLines.js";
import { pointer, screenToCell } from "../input/drag.js";
import { say } from "../speech/speech.js";
import { nameOf } from "../warmth/warmth.js";
import { noteHelpEvidence } from "../visitor/visitorBelief.js";
import { conductors, handsOf, zoneScreen } from "./conductors.js";
import { playSound } from "../sound/sounds.js";

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
const state = { asked: null, startedAt: null };


// the part furthest behind for its pace: the one that will need help
const slowestPart = () => conductors.parts.filter((part) => !part.helper).sort((one, other) => one.pace - other.pace)[0];
const askerFor = (part) => part.elf ?? conductors.parts.map((other) => other.elf).filter(Boolean)[0];

// The slowest asks us; a tap near its part and our hand pulls a share of it home. Nobody answers: a friend done with its own part steps in.
export function stepAskForHelp(seconds) {
  if (!state.asked && conductors.parts.length) {
    state.startedAt ??= seconds;
    if (seconds - state.startedAt > REBUILD.askAfter) {
      state.asked = slowestPart();
      const asker = askerFor(state.asked);
      if (asker) { say(asker, pick(REBUILD_LINES.ask), 3, { urgent: true }); asker.rebuildAsking = true; }
    }
    return;
  }
  const part = state.asked;
  if (!part || part.helper || part.uniforms.progress.value >= 1) return;
  const tap = pointer.taps.find((press) => Math.hypot(press.x - zoneScreen(part.zone).x, press.y - zoneScreen(part.zone).y) < REBUILD.askReachPixels
    || (part.elf && Math.hypot(press.x - part.elf.x, press.y - part.elf.y) < REBUILD.askReachPixels));
  if (tap) { pointer.taps.splice(pointer.taps.indexOf(tap), 1); helpWith(part, "visitor", seconds); return; }
  const friend = conductors.parts.find((other) => other.done && other.elf && other !== part)?.elf;
  if (friend) helpWith(part, friend, seconds);
}

function helpWith(part, helper, seconds) {
  part.helper = helper;
  const uniforms = part.uniforms;
  uniforms.secondFrom.value = uniforms.progress.value * REBUILD.spread + 0.001;
  uniforms.secondShare.value = REBUILD.secondShare;
  uniforms.secondMaker.value = helper === "visitor" ? MAKER.visitor : helper.index + 1;
  part.pace += REBUILD.helpPace;
  const asker = askerFor(part);
  if (asker) asker.rebuildAsking = false;
  if (helper === "visitor") { noteHelpEvidence(seconds); if (asker) say(asker, pick(REBUILD_LINES.thanks), 2.5, { urgent: true }); playSound("wish"); }
  else say(helper, part.elf ? REBUILD_LINES.friend.replace("{name}", nameOf(part.elf)) : REBUILD_LINES.friendNobody.replace("{part}", REBUILD_LINES.partNames[part.zone]), 2.5, { urgent: true });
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
export function resetAskForHelp() { Object.assign(state, { asked: null, startedAt: null }); }

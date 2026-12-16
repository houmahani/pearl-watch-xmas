import { SPEECH } from "../config/speech.js";
import { ELF } from "../config/elf.js";
import { crew } from "../crew/crew.js";
import { elfScale } from "../crew/updateElf.js";
import { groundScreenY } from "../world/screenMapping.js";
import { context } from "../draw/overlay.js";
import { babble } from "../sound/elfVoice.js";

const now = () => performance.now() / 1000;
let lastSaidAt = -Infinity;

// An elf says a few words: a small bubble over its hat, for a moment; only one elf talks at a time.
// together: said at the same moment as others (each elf's decision on a dropped pearl): it neither waits nor cuts the others
export function say(elf, text, seconds = SPEECH.seconds, { urgent = false, together = false } = {}) {
  if (!elf || !text) return false;
  const talking = crew.filter((other) => other !== elf && other.speech && now() < other.speech.until);
  if (!urgent && !together && (talking.length || now() - lastSaidAt < SPEECH.quietSeconds)) return false;   // one bubble at a time, and quiet between
  if (!together) for (const other of talking) other.speech = null;   // an urgent one cuts in
  elf.speech = { text, from: now(), until: now() + seconds };
  lastSaidAt = now();
  if (!elf.helper) babble(elf.personality, text);
  return true;
}

// every bubble, over the elves
export function drawSpeech() {
  const time = now();
  for (const elf of crew) {
    const speech = elf.speech;
    if (!speech || time > speech.until) continue;
    const scale = elfScale(elf);
    const footY = elf.climb > 0 ? groundScreenY() - elf.climb * scale : elf.y;
    const topY = footY - (ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2 + ELF.hatHeight) * scale - SPEECH.liftPixels;
    speech.anchor ??= { x: elf.x, y: topY };   // the bubble drifts slowly after its elf, so it can be read while the elf walks on
    speech.anchor.x += (elf.x - speech.anchor.x) * SPEECH.followShare;
    speech.anchor.y += (topY - speech.anchor.y) * SPEECH.followShare;
    const fade = Math.min(1, (time - speech.from) / SPEECH.fadeSeconds, (speech.until - time) / SPEECH.fadeSeconds);
    const near = Math.hypot(elf.x - speech.anchor.x, topY - speech.anchor.y) < SPEECH.tailReachPixels;
    drawOneBubble(speech.anchor.x, speech.anchor.y, speech.text, fade, near);
  }
}

function drawOneBubble(x, tipY, text, alpha, withTail) {
  const style = getComputedStyle(document.body);
  context.save();
  context.globalAlpha = alpha;
  context.font = `${SPEECH.fontPixels}px ${style.getPropertyValue("--hand")}`;
  const width = context.measureText(text).width + SPEECH.paddingPixels * 2, height = SPEECH.fontPixels + SPEECH.paddingPixels * 1.6;
  const left = Math.min(innerWidth - width - 6, Math.max(6, x - width / 2)), top = tipY - SPEECH.tailPixels - height;
  context.fillStyle = style.getPropertyValue("--card-paper");
  context.strokeStyle = style.getPropertyValue("--card-ink");
  context.lineWidth = 1.2;
  context.beginPath();
  context.roundRect(left, top, width, height, height / 2);
  if (withTail) {
    context.moveTo(x - 4, top + height);
    context.lineTo(x, tipY);
    context.lineTo(x + 3, top + height);
  }
  context.fill();
  context.stroke();
  context.fillStyle = style.getPropertyValue("--card-ink");
  context.textBaseline = "middle";
  context.fillText(text, left + SPEECH.paddingPixels, top + height / 2 + 1);
  context.restore();
}
if (import.meta.env.DEV) window.say = say;   // debug: make an elf talk

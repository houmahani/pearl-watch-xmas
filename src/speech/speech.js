import { SPEECH } from "../config/speech.js";
import { ELF } from "../config/elf.js";
import { crew } from "../crew/crew.js";
import { elfScale } from "../crew/updateElf.js";
import { groundScreenY } from "../world/screenMapping.js";
import { context } from "../draw/overlay.js";

const now = () => performance.now() / 1000;

// An elf says a few words: a small bubble over its hat, for a moment.
export function say(elf, text, seconds = SPEECH.seconds) {
  if (!elf || !text) return;
  elf.speech = { text, from: now(), until: now() + seconds };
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
    const fade = Math.min(1, (time - speech.from) / SPEECH.fadeSeconds, (speech.until - time) / SPEECH.fadeSeconds);
    drawOneBubble(elf.x, topY, speech.text, fade);
  }
}

function drawOneBubble(x, tipY, text, alpha) {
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
  context.moveTo(x - 4, top + height);
  context.lineTo(x, tipY);
  context.lineTo(x + 3, top + height);
  context.fill();
  context.stroke();
  context.fillStyle = style.getPropertyValue("--card-ink");
  context.textBaseline = "middle";
  context.fillText(text, left + SPEECH.paddingPixels, top + height / 2 + 1);
  context.restore();
}
if (import.meta.env.DEV) window.say = say;   // debug: make an elf talk

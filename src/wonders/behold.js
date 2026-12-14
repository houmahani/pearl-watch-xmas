import { crew } from "../crew/crew.js";
import { marvelInTurn } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";

const AWE_POSE = "admire";   // star eyes, hands under the chin
const SECOND_WORDS_DELAY = 2.4;   // seconds before another elf answers the first

// The elves on the ground stop what they are doing and behold a wonder: first in awe, one after the other, looking at it (lookX: a screen x, or the tree's
// centre), then each its own way (reactions: a pose per personality; react: one for all), facing us; one says something (words), another answers (answer).
export function behold(seconds, { lookX = innerWidth / 2, aweSeconds = 3, reactSeconds = 3, stagger = 0.5, reactions = {}, react = null, words = null, answer = null, firstSpeaker = null }) {
  const watchers = crew.filter((elf) => !elf.helper && !elf.ill && elf.climb <= 0);
  watchers.forEach((elf, order) => {
    const pose = reactions[elf.personality] ?? react;
    const steps = [{ pose: AWE_POSE, duration: aweSeconds, lookX }];
    if (pose) steps.push({ pose, duration: reactSeconds, facingUs: true });
    marvelInTurn(elf, seconds, steps, order * stagger);
  });
  const speaker = watchers.find((elf) => elf.personality === firstSpeaker) ?? watchers[0];
  if (words) speak(speaker, words, { urgent: true });
  const other = watchers.find((elf) => elf !== speaker);
  if (answer && other) setTimeout(() => speak(other, answer, { urgent: true }), SECOND_WORDS_DELAY * 1000);
}

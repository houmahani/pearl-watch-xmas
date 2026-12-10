import { LEARNING } from "../../config/learning.js";
import { PERSONALITIES, traitsOf } from "../personalities.js";

const CHANCE_TRAITS = new Set(["helpful", "guard", "asks"]);   // these stay between 0 and 1

const isWeight = (trait) => !CHANCE_TRAITS.has(trait);
const baseOf = (elf, trait) => (isWeight(trait) ? PERSONALITIES[elf.personality].weights[trait] : PERSONALITIES[elf.personality][trait]);
const roomOf = (trait) => (isWeight(trait) ? LEARNING.room.weights : LEARNING.room[trait]);

// The learned value of one trait (a weight like "danger", or "helpful", "guard", "asks").
export function learnedValue(elf, trait) {
  const traits = traitsOf(elf);
  return isWeight(trait) ? traits.weights[trait] : traits[trait];
}
function setLearned(elf, trait, value) {
  const traits = traitsOf(elf);
  if (isWeight(trait)) traits.weights[trait] = value;
  else traits[trait] = value;
}
// Moves a trait by amount, kept within its room around the personality.
export function nudgeTrait(elf, trait, amount) {
  const base = baseOf(elf, trait);
  let value = Math.min(base + roomOf(trait), Math.max(base - roomOf(trait), learnedValue(elf, trait) + amount));
  if (CHANCE_TRAITS.has(trait)) value = Math.min(1, Math.max(0, value));
  setLearned(elf, trait, value);
}
// Applies a lesson: { trait: amount, … }.
export function learnLesson(elf, lesson) {
  for (const trait in lesson) nudgeTrait(elf, trait, lesson[trait]);
}
// Slowly forgets: every drift eases back toward the personality.
export function relaxTraits(crew, deltaSeconds) {
  const keep = Math.pow(0.5, deltaSeconds / LEARNING.forgetHalfLife);
  for (const elf of crew) {
    for (const trait of learnableTraits(elf)) {
      const base = baseOf(elf, trait);
      setLearned(elf, trait, base + (learnedValue(elf, trait) - base) * keep);
    }
  }
}
export const learnableTraits = (elf) => [...Object.keys(PERSONALITIES[elf.personality].weights), ...CHANCE_TRAITS];
// How far each trait has drifted, as a share of its room (−1 … 1).
export const driftOf = (elf, trait) => (learnedValue(elf, trait) - baseOf(elf, trait)) / roomOf(trait);

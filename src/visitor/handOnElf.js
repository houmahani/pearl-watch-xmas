import { DEFAULT_LOOK, ELF_LOOKS } from "../config/elfLooks.js";
import { stepTickle } from "./tickle.js";
import { stepGreet } from "./greet.js";

const CROSS_POSE = "shoo";

// What the hand over a resting elf makes it do: laugh when tickled, get cross when tickled too much, say hello when the hand just rests there.
// Returns { name, seconds } (the pose and the seconds to play it at), or null.
export function reactToHand(memory, personality, feet, scale, point, seconds) {
  const tickled = stepTickle(memory, feet, scale, point, seconds);
  if (tickled) return { name: tickled === "cross" ? CROSS_POSE : "laugh", seconds };
  const greetings = (ELF_LOOKS[personality] ?? DEFAULT_LOOK).greetings;
  const greeting = stepGreet(memory, greetings, seconds);
  return greeting && { name: greeting.name, seconds: seconds - greeting.startedAt };
}

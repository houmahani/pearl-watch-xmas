import { VISITOR } from "../config/visitor.js";

// The hand resting over an elf (memory.over, from stepTickle): it says hello its own way, one greeting after the other,
// then not again for a while. Returns { name, startedAt } while it greets, else null.
export function stepGreet(memory, greetings, seconds) {
  memory.overSince = memory.over ? memory.overSince ?? seconds : null;
  if (seconds < (memory.greetUntil ?? 0)) return memory.greeting;
  const restedLongEnough = memory.over && seconds - memory.overSince > VISITOR.greetAfter;
  if (!restedLongEnough || seconds < (memory.nextGreetAt ?? 0)) return null;
  memory.greetCount = (memory.greetCount ?? -1) + 1;
  memory.greeting = { name: greetings[memory.greetCount % greetings.length], startedAt: seconds };
  memory.greetUntil = seconds + VISITOR.greetTime;
  memory.nextGreetAt = memory.greetUntil + VISITOR.greetCooldown;
  return memory.greeting;
}

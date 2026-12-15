import { inCells } from "./grid.js";

// How the elves notice the visitor's hand, remember where it breaks the tree, and what they make of the visitor (src/visitor/).
export const VISITOR = {
  noticeDistance: 260,   // px: a resting elf this close to the hand turns to face it (times the crew's wariness)
  eyeShift: 1.3,         // elf units the eyes slide toward what they look at
  gazeEase: 0.12,        // share of the way the eyes move each frame (soft, not snapping)
  memoryStrips: 24,      // the screen's width cut into strips, each remembering how long it was broken
  memoryHalfLife: 90,    // seconds for a strip's memory to halve
  guardAfter: 1.2,       // seconds of breaking in one strip before an elf comes to guard it (divided by the crew's wariness)
  guardRelease: 0.3,     // the guard leaves once the memory fades below this (divided by the crew's wariness)
  guardClearance: 55,    // px the guard keeps from ladders and other elves, so it stays readable
  shooDistance: 220,     // px: the guard shoos a breaking hand this close (times the crew's wariness)

  // the hand: a press on the fallen sand that barely moves is a click (help); a drag, or a press anywhere else, breaks at once
  tapMove: 6,            // px the hand may move and still be a click
  tapTime: 0.35,         // seconds a click may last
  helpReach: inCells(20),// cells between the click and the nearest sand on the ground
  helpAbovePile: 30,     // px above the sand's surface a click still lands on it
  giftFlight: 0.6,       // seconds the handed-over grains take to fly to the elf

  // the crew's belief about the visitor: evidence for helping and for breaking, both slowly forgotten
  helpWorth: 1.5,        // one helping click weighs as much as this many seconds of breaking
  beliefPrior: 1,        // evidence on each side before anything happens (a fresh visitor is "unsure")
  beliefHalfLife: 120,   // seconds for the evidence to halve
  relentlessHalfLife: 12,// seconds for "recent breaking" to halve
  relentlessHalf: 2,     // seconds of recent breaking that make the visitor half relentless
  helperAbove: 0.65,     // kindness above this: a helper
  breakerBelow: 0.35,    // kindness below this: a breaker
  relentlessAbove: 0.5,  // a breaker more relentless than this is relentless, otherwise playful
  verdictMemorySeconds: 45,  // the end card: breaking the tree this recently (seconds) and you are on the naughty list, whatever you did before
  niceListBreakLimit: 3,     // and so with more than this many seconds of breaking over the whole night

  // what the belief changes: wariness 1 = as before; below = relaxed, above = on guard
  waryWithHelper: 0.4,   // wariness with a sure helper
  waryWithBreaker: 1.6,  // wariness with a sure breaker
  waryFromRelentless: 0.5,   // added by a fully relentless visitor
  secondGuardAbove: 1.5, // wariness above this: a second elf stands guard
  stareAbove: 1.2,       // wariness above this: elves at home stand and stare at a hand coming close
  tickleRub: 1,          // body heights of wiggling over an elf (pointer not pressed) that make it laugh
  tickleMemory: 0.8,     // seconds for the wiggling to fade
  tickleReach: 1.5,      // × body width each side of the elf where the hand tickles it
  laughMemory: 15,       // seconds for "how much it has laughed lately" to fade
  laughTooMuch: 4.5,     // seconds of laughing lately past which it gets cross instead
  crossTime: 2.6,        // seconds it stays cross (shooing the hand)
  greetAfter: 0.35,      // seconds the hand rests over an elf before it says hello
  greetTime: 2.6,        // seconds the hello lasts
  greetCooldown: 6,      // seconds before the same elf says hello again
  turnDeadZone: 45,      // px the hand must pass the elf before it turns round to follow it
  laughTime: 2.2,        // seconds it laughs, longer if the tickling goes on
  thankTime: 1.4,        // seconds an elf waves its thanks
  betrayalWindow: 20,    // seconds: breaking this soon after helping (or while seen as a helper) makes them sulk
  sulkTime: 2.5,         // seconds they sulk, back turned
};

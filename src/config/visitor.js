// How the elves notice the visitor's hand, and remember where it breaks the tree.
export const VISITOR = {
  noticeDistance: 260,   // px: a resting elf this close to the hand turns to face it
  eyeShift: 1.3,         // elf units the eyes slide toward what they look at
  gazeEase: 0.12,        // share of the way the eyes move each frame (soft, not snapping)
  memoryStrips: 24,      // the screen's width cut into strips, each remembering how long it was broken
  memoryHalfLife: 90,    // seconds for a strip's memory to halve
  guardAfter: 1.2,       // seconds of breaking in one strip before an elf comes to guard it
  guardRelease: 0.3,     // the guard leaves once the memory fades below this
  guardClearance: 55,    // px the guard keeps from ladders and other elves, so it stays readable
  shooDistance: 220,     // px: the guard shoos a breaking hand this close
};

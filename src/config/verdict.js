// The line that tells the visitor what the elves think of them (src/verdict/): seconds on screen, and the least time between two lines
// (so a mind changing back and forth doesn't flicker; the latest one waits its turn).
export const VERDICT = { showSeconds: 6, quietSeconds: 8, lineSeconds: 3.5 };   // lineSeconds: a tip or a piece of news stays at least this long before the next

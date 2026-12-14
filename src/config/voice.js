// How often the elves speak (speech/voice.js): never two bubbles closer than gapSeconds (an urgent one excepted), each kind of thing at most once per its cooldown (s).
export const VOICE = {
  gapSeconds: 9,
  cooldowns: { catch: 3, scold: 10, tremor: 3, reason: 14, myWorkBroken: 18, proud: 30, ask: 10, answer: 10, nobodyCame: 20, belief: 20 },
  chances: { reason: 0.3, proud: 0.25, ask: 0.3, answer: 0.25 },
};

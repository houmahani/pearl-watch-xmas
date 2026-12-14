// How often the elves speak (speech/voice.js): never two bubbles closer than gapSeconds (an urgent one excepted), each kind of thing at most once per its cooldown (s).
export const VOICE = {
  gapSeconds: 4,
  cooldowns: { tremor: 3, reason: 14, myWorkBroken: 18, proud: 30, ask: 10, answer: 10, nobodyCame: 20, belief: 20 },
  chances: { reason: 0.35, proud: 0.25, ask: 0.6, answer: 0.6 },
};

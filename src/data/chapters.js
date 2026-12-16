// The game is one night: Christmas Eve, from the late afternoon to midnight (the eight nights live on the `game` branch).
// threats: what the director sends all night (threats/threats.js), the first one taught alone with the tip; title and tip are what the visitor reads
// beats: moments that always come, at that share of the night (game/nightBeats.js): an event, or a threat, with its own line
export const NIGHTS = [
  {
    date: 24, title: "Christmas Eve", threats: ["magpie", "magpiePair", "magpieFeint"], tip: "Tap the magpie before it takes a pearl.", seconds: 90,
    beats: [
      { at: 0.55, event: "storm" },   // a snowstorm at dusk: it knocks ladders over, the elves shiver (the flocks pick their own moment: bird/birdMoments.js)
    ],
  },
];

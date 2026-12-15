// The game is one night: Christmas Eve, from the late afternoon to midnight (the eight nights live on the `game` branch).
// threats: what the director sends all night (threats/threats.js), the first one taught alone with the tip; title and tip are what the visitor reads
// beats: moments that always come, at that share of the night (game/nightBeats.js): an event, or a threat, with its own line
export const NIGHTS = [
  {
    date: 24, title: "Christmas Eve", threats: ["magpie", "magpiePair"], tip: "Tap the magpie before it takes a pearl.", seconds: 90,
    beats: [
      { at: 0.3, event: "magpiePair", tip: "Two at once!" },
      { at: 0.42, event: "firstSnow" },
      { at: 0.55, event: "gust" },
      { at: 0.66, event: "midnightRush" },
      { at: 0.84, event: "magpieKing", tip: "The magpie king!!" },   // the night's last moment: midnight strikes once the tree is back (game/midnight.js)
    ],
  },
];

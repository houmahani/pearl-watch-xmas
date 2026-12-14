// The game's nights, played one after the other (for now the first two, to test the core). Each brings its threats: the magpies, and nature.
// threats: what this night adds (threats/threats.js), the first one taught alone with the tip; title and tip are what the visitor reads
// beats: moments that always come, at that share of the night (game/nightBeats.js), so something new happens all the way to midnight
export const NIGHTS = [
  {
    date: 17, title: "One magpie", threats: ["magpie", "gust"], tip: "Tap the magpie before it takes a pearl.",
    beats: [{ at: 0.3, event: "gust" }, { at: 0.55, event: "wishStar" }, { at: 0.8, event: "midnightRush" }],
  },
  {
    date: 18, title: "Two at once", threats: ["magpiePair", "icicle"], tip: "They come in pairs now. Choose fast.",
    beats: [{ at: 0.3, event: "icicles" }, { at: 0.55, event: "wishStar" }, { at: 0.8, event: "midnightRush" }],
  },
];

// The game's nights, 17 to 24 December, played one after the other. Each brings a new trick of the magpies and something from nature.
// threats: what this night adds (threats/threats.js), the first one taught alone with the tip; title and tip are what the visitor reads
// beats: moments that always come, at that share of the night (game/nightBeats.js): an event, or a threat, with its own line; calm: a gentler night
export const NIGHTS = [
  {
    date: 17, title: "One magpie", threats: ["magpie", "gust"], tip: "Tap the magpie before it takes a pearl.",
    beats: [{ at: 0.12, event: "helloTip" }, { at: 0.3, event: "gust" }, { at: 0.55, event: "wishStar" }, { at: 0.8, event: "midnightRush" }],
  },
  {
    date: 18, title: "Two at once", threats: ["magpiePair", "icicle"], tip: "They come in pairs now. Choose fast.",
    beats: [{ at: 0.12, event: "snowballFight" }, { at: 0.42, event: "icicles" }, { at: 0.6, event: "wishStar" }, { at: 0.82, event: "midnightRush" }],
  },
  {
    date: 19, title: "The quick one", threats: ["magpieFast", "meteorShower"], tip: "This one is fast. Keep your eyes open.",
    beats: [{ at: 0.15, event: "cocoa" }, { at: 0.35, event: "meteorShower", tip: "A meteor shower! Tap the stars falling on the tree." }, { at: 0.6, event: "wishStar" }, { at: 0.82, event: "midnightRush" }],
  },
  {
    date: 20, title: "The big one", threats: ["magpieBig", "gust"], tip: "The big one takes two taps.",
    beats: [{ at: 0.25, event: "gust", tip: "Wind! A ladder held by a friend won't fall." }, { at: 0.5, event: "gust" }, { at: 0.62, event: "wishStar" }, { at: 0.82, event: "midnightRush" }],
  },
  {
    date: 21, title: "In the snow", threats: ["magpieHidden", "storm"], tip: "Hard to see tonight. Watch for the glint of an eye.",
    beats: [{ at: 0.3, event: "storm", tip: "A snowstorm!" }, { at: 0.6, event: "wishStar" }, { at: 0.82, event: "midnightRush" }],
  },
  {
    date: 22, title: "A quiet night", threats: ["magpie"], tip: "A quiet night. Look up.", calm: true,
    beats: [{ at: 0.45, event: "wishStar" }, { at: 0.85, event: "midnightRush" }],
  },
  {
    date: 23, title: "The plan", threats: ["magpieFeint", "icicle", "meteorShower", "storm"], tip: "They plan now: one chatters to catch your eye, another slips in silently.",
    beats: [{ at: 0.25, event: "storm" }, { at: 0.45, event: "meteorShower" }, { at: 0.6, event: "wishStar" }, { at: 0.8, event: "midnightRush" }],
  },
  {
    date: 24, title: "The magpie king", threats: ["magpieKing", "magpieSwarm"], tip: "The magpie king wants the top of the tree. Three taps!",
    beats: [{ at: 0.5, event: "wishStar" }, { at: 0.8, event: "midnightRush" }],
  },
];

// The elves' job for the evening (src/pearls/, src/star/): hang every glowing pearl on the tree, then, once it is night, put the star on top.
// count: pearls in the basket; colours: one each, in turn; radius: elf units; basketShare: where the basket stands, × half the tree's width from the trunk;
// workers: elves hanging pearls at once; hangSeconds: how long hanging one takes; spotSpread: how far across a tier the pearls may sit (0–1); margin: rows kept clear at the top and bottom (share of the tree's height)
export const PEARLS = {
  allHung: { cheerSeconds: 1.8, stagger: 0.4, hopeAfter: 2.6, sayingSeconds: 2.4 },   // every pearl up: the cheer, and a moment later the hope that the magpies keep away
  count: 6,
  hungAtStart: 2, startFromLowest: 4,   // hung at the start: two, at random among the four lowest spots      // already on the tree when we arrive, so a magpie always has something to steal
  perNight: 6,         // pearls the elves bring tonight, the lowest spots first: the decoration climbs towards the star
  colours: ["#FFD88E", "#8FE0F2", "#D3A4F6", "#B4C2FF", "#F6B8D2", "#A8F0D4", "#F2F0FF", "#C8A8FF"],
  radius: 4.6,
  basketShare: 0.18,
  workers: 3,
  // the basket's pace: the elves take a new pearl from it only this often (seconds; one ready at the start after firstAfter), so the tree dresses up over the night
  // and the last ones go up near midnight; a pearl lying in the snow is fetched at once
  basketPace: { everySeconds: 9, firstAfter: 3 },
  hangSeconds: 0.9,
  // a pearl not too high is tossed up onto its spot from the ground instead of a ladder: highest spot tossed (elf units above the ground), when it leaves the hands, the whole toss (seconds)
  toss: { maxHeight: 240, release: 0.35, seconds: 0.9 },
  // a pearl above toss.maxHeight is a team job, one at a time: the climber goes up empty-handed, a friend holds the ladder, another brings the pearl and tosses it up;
  // passPatience: seconds the climber waits up there for it before giving up
  team: { passPatience: 12 },
  spotSpread: 0.72,
  margin: [0.14, 0.1],
  emptySpot: 0.4,          // opacity of the dotted ring where a pearl is still missing
  glowPixels: 26,           // its halo at night
  nightCore: 0.5,           // the white-hot core at night, × radius, so it reads against the glittering tree
  nightPulse: 0.25,         // how much it breathes at night
  shakenLoose: 4,           // cells past the knock's radius where a hung pearl is shaken loose
  gravity: 1400,            // px/s² as it falls
  bounce: 0.35,             // share of its speed it keeps bouncing
  roll: 1.6,                // per second: how fast its roll slows down
};

// The star: waiting as a faint outline at the tip from the start; carried up once every pearl hangs and the evening has reached nightFrom.
export const STAR = {
  onlyAtTheEnd: true,   // in the game the star goes up only when Christmas Eve is held (game/stepGame.js)
  nightFrom: 0.7,           // share of the evening
  radius: 9,                // elf units
  outline: 0.35,            // opacity of the waiting outline
  colour: "#FFF4D6",
  glowPixels: 34,
  raysTurn: 0.15,           // turns per second of its fine rays
  flareSeconds: 2.5,        // how long every pearl flares when it goes up
  cheerSeconds: 4,          // how long the crew cheers
  waveSpeedCells: 220,      // the wave of light that runs down the tree from the star: cells per second
  waveWidthCells: 26,
  waveLight: 0.7,           // how much brighter a dot gets as it passes (more bleaches the colours into a white band)
  waveGrow: 0.6,            // how much bigger
  afterglow: 0.3,           // the light it leaves behind, fading over afterglowSeconds
  afterglowSeconds: 5,
  teaseSeconds: 3,          // midnight with too few pearls: the star sputters at the tip this long, then dies (star/drawStar.js)
};

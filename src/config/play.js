// The visitor's part in the evening (src/play/): catching the pearls the elves toss up, hanging pearls from the basket or the snow, receiving the star; and the snowball a naughty visitor gets.
export const PLAY = {
  catchRadius: 34,          // px round a pearl or the star where a press catches it
  flySeconds: 0.9,          // a caught pearl's flight to its spot
  flyArc: 0.25,             // how high it arcs, × the distance
  invite: {
    firstAfter: 12,         // seconds before an elf first tosses a pearl up to the visitor
    everyMin: 22, everyMax: 40,
    riseSeconds: 0.7,       // the pearl rising from its hands
    hoverSeconds: 5,        // it waits in the air this long for the visitor
    height: 0.42,           // where it hangs: share of the way from the ground to the tree's tip
    release: 0.35,          // seconds into the toss when it leaves the hands
    testEvery: 8,           // with ?invite
  },
  snowball: {
    cooldown: 14,           // seconds between two snowballs
    chance: 0.5,            // chance per second, once the cooldown is over, that a naughty visitor gets one
    flySeconds: 0.75,
    splatPixels: 130,       // its size on the glass
    meltSeconds: 5,
    laughSeconds: 2.4,
  },
  star: {
    offerSeconds: 9,        // how long the elf holds the star out to the visitor before taking it up itself
    flySeconds: 1.4,
    trustedLabels: ["helper", "unsure"],   // who the elves let put the star up
  },
  ring: { pixels: 16, speed: 1.4 },   // the soft ring pulsing round what the visitor can catch
};

// The visitor's part in the evening (src/play/): catching the pearls the elves toss up, hanging pearls from the basket or the snow, receiving the star; and the snowball a naughty visitor gets.
export const PLAY = {
  catchRadius: 34,          // px round a pearl or the star where a press catches it
  falling: { reach: 2, lagSeconds: 0.3 },   // a falling pearl: × catchRadius round it, and the stretch it fell through in the last lagSeconds counts too (the eye lags behind it)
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
    flySeconds: 1.05,
    splatPixels: 280,       // its size on the glass
    meltSeconds: 6.5,
    arcPixels: 180,         // how high it loops on its way to us
    nearPixels: 150,        // its radius just before it hits the glass
    sprayCount: 26,         // flakes bursting out on impact
    sprayPixels: 260,       // how far they fly
    shakeSeconds: 0.4,      // the screen jolts on impact
    laughSeconds: 2.4,
  },
  star: {
    offerSeconds: 9,        // how long the elf holds the star out to the visitor before taking it up itself
    flySeconds: 1.4,
    trustedLabels: ["helper", "unsure"],   // who the elves let put the star up
  },
  ring: { pixels: 16, speed: 1.4 },   // the soft ring pulsing round what the visitor can catch
};

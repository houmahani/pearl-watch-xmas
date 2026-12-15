// What the elves say, by moment (speech/voice.js). {name}: another elf's name; {grains}: a count from the GPU's ledger.
export const VOICES = {
  tremor: ["Careful!!", "Whoa! Easy!", "Stop shaking us!", "Hey! The tree!"],
  tremorHard: ["Stop it!!", "Our tree!!", "Aaah! Careful!"],
  // why it picked that gap: its strongest reason
  size: ["That big hole's mine!", "I'll take the big one."],
  heightHigh: ["I'll take the high one.", "Up top for me!"],
  heightLow: ["Something low for me.", "Not up there. Down here."],
  distance: ["Close by. My legs…", "This one's near."],
  continuity: ["Finishing what I started.", "Back to my spot."],
  ladder: ["A ladder's up already!", "I'll use that ladder."],
  crowd: ["{name} has that side. I'll go here.", "Leaving that one to {name}."],
  // it skipped a better gap because of the hand
  avoidsHand: ["Not near your hand.", "I'll stay away from that hand."],
  avoidsHandRemembers: ["Not near your hand. Not after last night.", "You broke my part before. Not there."],
  // the hand broke what it had put back
  myWorkBroken: ["My part! Again…", "I just fixed that!", "Hey, I made that!"],
  // done, proud, counted on the GPU grain by grain
  proud: ["{grains} grains of this tree are mine.", "That's {grains} grains I put back!"],
  // asking each other, answering
  askHold: ["Hold my ladder?", "Someone hold me?"],
  answerHold: ["Got you, {name}!", "Holding it!"],
  askSand: ["Sand, anyone?", "Bring me sand?"],
  answerSand: ["Coming, {name}!", "Sand on its way!"],
  nobodyCame: ["Fine. I'll do it myself.", "Nobody? Hmph."],
  // the wonders
  firstSnow: ["Snow! The first snow!", "Look… it's snowing!"],
  firstSnowAnswer: ["It tickles my nose!", "Catch one!"],
  frost: ["Frost! It's my night!", "Look how it sparkles!"],
  frostAnswer: ["So sparkly…", "It's even prettier than yesterday."],
  aurora: ["The northern lights!", "Ooh… the sky is dancing."],
  auroraAnswer: ["Dance with us!", "Let's dance!"],
  geese: ["Take me with you!", "Geese! Where are they going?"],
  geeseAnswer: ["They'll be back in spring, Bramble.", "Wave goodbye!"],
  lightingUp: ["Ooh…", "Oh… look at it."],
  lightingUpAnswer: ["It's glowing! Our tree is glowing!", "We did that. We did that!"],
  // the arrival: the hand appears, then comes over the tree
  noticed: ["Oh! Someone's here!", "Hello? Who's there?"],
  dontTouch: ["Don't touch it…", "Careful… it's only sand."],
  // the rescue
  catching: ["I've got it!", "Catch!", "Mine!"],
  caught: ["Got them!", "Phew! Saved them.", "Caught them!"],
  scold: ["Really?!", "Hey! We just fixed that!", "Why?!", "That's our tree!"],
  // the patchwork shows for the first time
  patchwork: ["Look! Each colour is one of us.", "See? That's all our work."],
  // what the crew made of the visitor
  helper: ["I like this one.", "You're nice, you know."],
  playful: ["Hey! Stop that!", "Not the tree!"],
  relentless: ["Not you again…", "Why do you keep doing that?"],
};

// What the elves say, by moment (speech/voice.js). {name}: another elf's name; {grains}: a count from the GPU's ledger.
export const VOICES = {
  tremor: ["Careful!!", "Whoa!", "Easy!", "The tree!"],
  tremorHard: ["Stop it!!", "Our tree!!", "Aaah!"],
  // why it picked that gap: its strongest reason
  size: ["The big one's mine!", "Big hole!"],
  heightHigh: ["Up top!", "The high one!"],
  heightLow: ["Down here.", "A low one."],
  distance: ["This one's near.", "Close by."],
  continuity: ["Back to my spot.", "Finishing mine."],
  ladder: ["A ladder's up!", "I'll use that ladder."],
  crowd: ["{name} has that.", "I'll go here."],
  // it skipped a better gap because of the hand
  avoidsHand: ["Not near your hand.", "Away from the hand."],
  avoidsHandRemembers: ["Not after last night.", "You broke mine before."],
  // the hand broke what it had put back
  myWorkBroken: ["My part! Again…", "I just fixed that!", "I made that!"],
  // done, proud, counted on the GPU grain by grain
  proud: ["{grains} grains are mine!", "{grains} grains by me!"],
  // asking each other, answering: {name} is the elf asked, or the one who asked
  askHold: ["{name}, hold it?", "{name}! My ladder?"],
  answerHold: ["Got you, {name}!", "Holding!"],
  askSand: ["{name}, sand?", "Sand, {name}?"],
  answerSand: ["Coming, {name}!", "Sand's coming!"],
  nobodyCame: ["Fine. Myself.", "Nobody? Hmph."],
  // the wonders
  firstSnow: ["Snow!", "It's snowing!"],
  firstSnowAnswer: ["It tickles!", "Catch one!"],
  frost: ["Frost! My night!", "It sparkles!"],
  frostAnswer: ["So sparkly…", "Prettier than ever."],
  aurora: ["Northern lights!", "The sky's dancing!"],
  auroraAnswer: ["Dance with us!", "Let's dance!"],
  geese: ["Take me along!", "Geese!"],
  geeseAnswer: ["Back in spring!", "Wave goodbye!"],
  lightingUp: ["Ooh…", "Look at it."],
  lightingUpAnswer: ["It's glowing!", "We did that!"],
  // the arrival: the hand appears, then comes over the tree
  noticed: ["Oh! Hello!", "Who's there?"],
  dontTouch: ["Don't touch it…", "Careful…"],
  // the rescue
  catching: ["Got it!", "Catch!", "Mine!"],
  caught: ["Got them!", "Phew!", "Saved!"],
  scold: ["Really?!", "Hey!", "Why?!", "Our tree!"],
  // defending the pearls: taking a magpie on (split: the hand has the other one), and how the throw went
  defend: ["Mine!", "I've got it!", "Leave it to me!"],
  defendSplit: ["You take that one!", "That one's yours!"],
  defendHit: ["Got it!", "Bullseye!", "Shoo!"],
  defendMiss: ["Missed!", "Oops…", "Argh!"],
  // the patchwork shows for the first time
  patchwork: ["Each colour is one of us!", "All our work!"],
  // what the crew made of the visitor
  helper: ["I like you.", "You're nice."],
  playful: ["Hey! Stop!", "Not the tree!"],
  relentless: ["You again…", "Why?!"],
};

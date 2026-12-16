// What is part of the one-night game. Everything set false is still in the code, only switched off. A tap is for the magpies; a drag or a hold on the tree breaks it (the visitor may be naughty).
// handBreaks: a drag or a hold on the tree knocks grains loose; helpClicks: a click on fallen sand hands it to an elf; shake: shaking the window shakes the tree;
// treeBreaks: the magpies knock grains loose and the elves mend them, the tree can fall apart; elvesThrow: the elves throw snowballs at magpies the hand isn't covering
// ladderHolding: an elf up a tall ladder asks a friend, or us, to hold it ("Hold my ladder?"): too distracting
// pearlTeam: a pearl too high to toss is a team job (the climber goes up empty-handed, a friend brings the pearl); off, the climber carries its own
// passingGeese: flights of wild geese crossing high now and then, glowing pale (true, false, or "night": only once it is night, where they are beautiful)
// lines: the small lines under the date card (tips, news; no time to read them)
// worldBirds / worldGusts: birds and gusts of wind now and then (the night's own snow, gust and snowball fight are beats in data/chapters.js); bonding: little games, the clumsy one's drops, the dozer; verdict: the nice/naughty list line
export const EXPERIENCE = {
  handBreaks: false,
  helpClicks: false,
  shake: false,
  treeBreaks: false,
  elvesThrow: false,
  lines: false,
  passingGeese: "night",
  ladderHolding: false,
  pearlTeam: false,
  worldBirds: false,
  worldGusts: false,
  bonding: false,
  verdict: false,
};

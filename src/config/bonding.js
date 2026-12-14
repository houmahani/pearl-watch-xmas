// Time with the elves (src/bonding/): small moments in the first nights, the same one tap, to get to know them before you have to choose between them.
export const BONDING = {
  // meeting the crew on the first night: each says hello for helloSeconds, gapSeconds after the one before
  meet: { helloSeconds: 2.2, gapSeconds: 1.1 },
  // the snowball fight: rounds thrown each way; seconds between one of theirs and the next; px round an elf a tap throws back at it; our ball's flight
  fight: { rounds: 3, nextThrowSeconds: 2.2, tapRadius: 70, flySeconds: 0.55, ballPixels: 26, giveUpSeconds: 9 },
  // the hot cocoa at the tree's foot: how long it waits, px round it (or round an elf) a tap takes it (or gives it)
  cocoa: { waitSeconds: 14, tapRadius: 60, giveRadius: 70, size: 1.3, basketSide: -0.32 },
  // the clumsy one sometimes drops its pearl up the ladder (chance per second while it climbs); px round it a tap catches it
  drop: { chancePerSecond: 0.12, catchRadius: 60, hugSeconds: 2.6 },
  // the sleepy one dozing on its perch: px round it a tap wakes it; how long it grumbles
  doze: { tapRadius: 60, grumbleSeconds: 1.8 },
  // the little games an elf starts on its own: seconds between two (a bonding night, another night), how long it waits for our tap, how long the answer lasts
  play: { everyBonding: [7, 11], everyLater: [25, 40], waitSeconds: 4, answerSeconds: 2.4, tapRadius: 70 },
  // the photo on the midnight card: size (px) and the elves' scale in it
  photo: { width: 230, height: 120, scale: 1.25 },
};

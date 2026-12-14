import { BONDING } from "../config/bonding.js";
import { crew } from "../crew/crew.js";
import { groundScreenY } from "../world/screenMapping.js";
import { elfScale } from "../crew/updateElf.js";
import { pearls } from "../pearls/pearls.js";
import { sendPearlToTree } from "../pearls/pearlFlight.js";
import { marvel } from "../wonder/marvel.js";
import { playSound } from "../sound/sounds.js";

const DROP = BONDING.drop;

// Now and then the clumsy one fumbles the pearl it carries up the ladder: it falls. Nothing says so; a visitor quick enough catches it.
export function stepClumsyDrop(deltaSeconds) {
  for (const elf of crew) {
    if (elf.personality !== "clumsy" || elf.helper || elf.task !== "pearlClimb" || !elf.pearl || Math.random() > DROP.chancePerSecond * deltaSeconds) continue;
    const pearl = elf.pearl;
    Object.assign(pearl, { state: "falling", carrier: null, droppedBy: elf, x: elf.x, y: groundScreenY() - elf.climb * elfScale(elf), speedX: 0, speedY: -40 });
    elf.pearl = null;
    elf.carrying = 0;
    elf.task = "climbDown";
    playSound("pearlLands");
  }
}

// the pearl it dropped, still falling, near the tap
export const droppedPearlAt = (x, y) => pearls.find((pearl) => pearl.state === "falling" && pearl.droppedBy && Math.hypot(pearl.x - x, pearl.y - y) < DROP.catchRadius);

// caught: the pearl flies to its spot, and the clumsy one, once down, turns to us and blows its thanks
export function catchDroppedPearl(pearl, seconds) {
  const elf = pearl.droppedBy;
  pearl.droppedBy = null;
  sendPearlToTree(pearl, pearl.x, pearl.y, seconds);
  playSound("chime", 6);
  if (elf && crew.includes(elf)) marvel(elf, seconds, { pose: "blowKiss", duration: DROP.hugSeconds, delay: 0.8, facingUs: true });
}

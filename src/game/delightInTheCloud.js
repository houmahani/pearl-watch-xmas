import { CLOUD_PLAY } from "../config/rebuild.js";
import { lerp } from "../helpers/math.js";
import { pointer } from "../input/drag.js";
import { coreElves } from "../warmth/warmth.js";
import { holdsCloud } from "../rebuild/rebuild.js";
import { isMarvelling, marvel } from "../wonder/marvel.js";

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// While the end's cloud swirls, the elves on the ground enjoy it: one pose after another, each its own ways, looking at the hand stirring it.
export function delightInTheCloud(seconds) {
  if (!holdsCloud()) return;
  for (const elf of coreElves()) {
    if (elf.ill || elf.climb > 0 || isMarvelling(elf, seconds) || seconds < (elf.delightAt ?? 0)) continue;
    const poses = CLOUD_PLAY.poses[elf.personality] ?? CLOUD_PLAY.poses.eager;
    marvel(elf, seconds, { pose: pick(poses), duration: CLOUD_PLAY.poseSeconds, lookX: pointer.screen?.x ?? innerWidth / 2 });
    elf.delightAt = seconds + CLOUD_PLAY.poseSeconds + lerp(CLOUD_PLAY.gapSeconds[0], CLOUD_PLAY.gapSeconds[1], Math.random());
  }
}
